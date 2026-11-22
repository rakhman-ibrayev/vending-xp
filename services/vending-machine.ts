import SerialService, { type XPFrame } from './serial-service'
import { COMMANDS, OPTION_DEFAULTS, TIMEOUT, XP } from './constants'
import { slotToMotor, type ShelfLayout } from './xp-frame'
import { logger } from './logger-service'

export interface MotorResult {
  outcome: 'success' | 'fault' | 'timeout' | 'send_failed'
  /** Row/column the board reported in its reply (success or fault). */
  replyRow?: number
  replyCol?: number
  durationMs: number
}

export interface InitializationSettings {
  devicePath?: string
  baudRate?: number
  dataBits?: number
  stopBits?: number
  parity?: 0 | 1 | 2
}

class VendingMachineAPI {
  private static isInitialized = false
  private static initPromise: Promise<boolean> | null = null
  private static consumers = 0
  private static shelfLayout: ShelfLayout | null = null
  // Serializes vends so only one command/reply exchange is in flight at a time.
  private static vendQueue: Promise<unknown> = Promise.resolve()

  static init(settings: InitializationSettings = {}): Promise<boolean> {
    if (this.isInitialized) return Promise.resolve(true)
    // Concurrent callers (several hooks mount at once) share one open attempt.
    if (!this.initPromise) {
      this.initPromise = this.connect(settings).finally(() => {
        this.initPromise = null
      })
    }
    return this.initPromise
  }

  private static async connect({
    devicePath = OPTION_DEFAULTS.DEVICE_PATH,
    baudRate = OPTION_DEFAULTS.BAUD_RATE,
    dataBits = OPTION_DEFAULTS.DATA_BITS,
    stopBits = OPTION_DEFAULTS.STOP_BITS,
    parity = OPTION_DEFAULTS.PARITY
  }: InitializationSettings): Promise<boolean> {
    logger.hardware.initializing({ devicePath, baudRate })

    const connected = await SerialService.connect({
      devicePath,
      baudRate,
      dataBits,
      stopBits,
      parity
    })

    // A release() that dropped consumers to zero while we were opening wins.
    if (connected && this.consumers === 0) {
      SerialService.disconnect()
      return false
    }

    if (connected) {
      this.isInitialized = true
      logger.hardware.initialized()
    } else {
      logger.hardware.initializationFailed()
    }

    return connected
  }

  /** Registers a consumer of the serial port (e.g. a mounted hook). */
  static acquire() {
    this.consumers++
  }

  /** Releases a consumer; the port is closed when the last one is gone. */
  static release() {
    this.consumers = Math.max(0, this.consumers - 1)
    if (this.consumers === 0) this.close()
  }

  static close() {
    this.isInitialized = false
    SerialService.disconnect()
  }

  /** Machine's shelf layout (vending_machines.shelf_layout); maps slots to motors. */
  static setShelfLayout(layout: ShelfLayout | null) {
    this.shelfLayout = layout
  }

  static getShelfLayout(): ShelfLayout | null {
    return this.shelfLayout
  }

  // slotIndex is the DB slot_index; its motor address comes from the shelf layout.
  static vendProduct(slotIndex: number): Promise<{ success: boolean }> {
    return this.enqueue(() => this.vendNow(slotIndex))
  }

  /**
   * Technician motor test: runs the motor at an explicit row/column, bypassing
   * the slot mapping, and reports exactly what the board answered. Shares the
   * vend queue, so it never overlaps a customer vend.
   */
  static testMotor(
    row: number,
    col: number,
    timeoutMs: number = TIMEOUT.RESPONSE_MS
  ): Promise<MotorResult> {
    const valid = (n: number) =>
      Number.isInteger(n) && n >= 1 && n <= XP.MAX_ROWS
    if (!valid(row) || !valid(col)) {
      return Promise.resolve({ outcome: 'send_failed', durationMs: 0 })
    }
    return this.enqueue(() => this.exchange(row, col, 0, timeoutMs))
  }

  private static enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.vendQueue.then(task)
    this.vendQueue = run.catch(() => undefined)
    return run
  }

  private static async vendNow(
    slotIndex: number
  ): Promise<{ success: boolean }> {
    if (!this.shelfLayout) {
      logger.hardware.invalidSlot(slotIndex, 'shelf layout not loaded')
      return { success: false }
    }

    const motor = slotToMotor(this.shelfLayout, slotIndex)
    if (!motor) {
      logger.hardware.invalidSlot(slotIndex, 'slot not in shelf layout', {
        layout: JSON.stringify(this.shelfLayout)
      })
      return { success: false }
    }

    const result = await this.exchange(
      motor.row,
      motor.col,
      slotIndex,
      TIMEOUT.RESPONSE_MS
    )
    return { success: result.outcome === 'success' }
  }

  /**
   * Sends one motor-run command and waits for the matching reply.
   * `slot` is only used for logging (0 = technician motor test).
   */
  private static exchange(
    row: number,
    col: number,
    slot: number,
    timeoutMs: number
  ): Promise<MotorResult> {
    logger.hardware.vendingStarted(slot, { row, col }, timeoutMs)
    const startedAt = Date.now()

    return new Promise(resolve => {
      let settled = false
      let timeoutId: ReturnType<typeof setTimeout> | undefined

      const finish = (result: Omit<MotorResult, 'durationMs'>) => {
        settled = true
        if (timeoutId) clearTimeout(timeoutId)
        unsubscribe()
        resolve({ ...result, durationMs: Date.now() - startedAt })
      }

      const unsubscribe = SerialService.onData((frame: XPFrame) => {
        if (settled) return

        if (frame.cmd === COMMANDS.MOTOR_RUN) {
          // Only a success for *this* motor counts; a stale reply must not
          // complete the current order.
          if (frame.data1 !== row || frame.data2 !== col) {
            logger.hardware.replyIgnored(slot, 'row/col mismatch', {
              ...frame
            })
            return
          }
          logger.hardware.vendingSuccess(slot, frame.data1, frame.data2)
          finish({
            outcome: 'success',
            replyRow: frame.data1,
            replyCol: frame.data2
          })
        } else if (frame.cmd === COMMANDS.MOTOR_ERROR) {
          // Only one vend is in flight, so any motor error fails it.
          if (frame.data1 !== row || frame.data2 !== col) {
            logger.hardware.replyIgnored(
              slot,
              'fault row/col mismatch (treated as failure)',
              {
                ...frame
              }
            )
          }
          logger.hardware.vendingFailed(slot, frame.data1, frame.data2, {
            row,
            col
          })
          finish({
            outcome: 'fault',
            replyRow: frame.data1,
            replyCol: frame.data2
          })
        }
      })

      timeoutId = setTimeout(() => {
        if (settled) return
        logger.hardware.vendingTimeout(slot, timeoutMs, { row, col })
        finish({ outcome: 'timeout' })
      }, timeoutMs)

      SerialService.sendCommand(COMMANDS.MOTOR_RUN, row, col)
        .then(sent => {
          if (settled || sent) return
          logger.hardware.motorRunCommandFailed(
            new Error('Serial write returned false'),
            slot
          )
          finish({ outcome: 'send_failed' })
        })
        .catch(error => {
          if (settled) return
          logger.hardware.motorRunCommandFailed(
            error instanceof Error ? error : new Error(String(error)),
            slot
          )
          finish({ outcome: 'send_failed' })
        })
    })
  }
}

export default VendingMachineAPI
