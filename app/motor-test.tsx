import { Screen } from '@/modules/screen'
import { Button, colors, fonts, radii } from '@/ui'
import { alert } from '@/lib/alert'
import VendingMachineAPI, { type MotorResult } from '@/services/vending-machine'
import { XP } from '@/services/constants'
import { router } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

/**
 * Technician-only screen (opened from the exit modal after the technician
 * code): runs a motor at an explicit row/column and shows the board's reply,
 * to find which controller address each physical coil is wired to.
 */

/** Per-address wait during a scan; a spin takes ~2 s, faults come back at once. */
const SCAN_TIMEOUT_MS = 4000

const NUMBERS = Array.from({ length: XP.MAX_ROWS }, (_, i) => i + 1)

interface Attempt {
  id: number
  row: number
  col: number
  result: MotorResult
}

const OUTCOME_LABEL: Record<MotorResult['outcome'], string> = {
  success: 'Успех — мотор провернулся',
  fault: 'Ошибка мотора',
  timeout: 'Нет ответа',
  send_failed: 'Не отправлено (порт)'
}

const OUTCOME_COLOR: Record<MotorResult['outcome'], string> = {
  success: colors.success,
  fault: colors.danger,
  timeout: colors.muted,
  send_failed: colors.danger
}

const describe = ({ outcome, replyRow, replyCol, durationMs }: MotorResult) => {
  const reply =
    replyRow != null ? ` (ответ: ряд ${replyRow}, кол. ${replyCol})` : ''
  return `${OUTCOME_LABEL[outcome]}${reply} · ${durationMs} мс`
}

const NumberPicker = ({
  label,
  value,
  onChange,
  disabled
}: {
  label: string
  value: number
  onChange: (n: number) => void
  disabled: boolean
}) => (
  <View style={styles.picker}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.chips}>
      {NUMBERS.map(n => (
        <Pressable
          key={n}
          disabled={disabled}
          onPress={() => onChange(n)}
          style={[styles.chip, n === value && styles.chipActive]}
        >
          <Text style={[styles.chipText, n === value && styles.chipTextActive]}>
            {n}
          </Text>
        </Pressable>
      ))}
    </View>
  </View>
)

const MotorTest = () => {
  const [row, setRow] = useState(1)
  const [col, setCol] = useState(1)
  const [isRunning, setIsRunning] = useState(false)
  const [attempts, setAttempts] = useState<Attempt[]>([])

  const [scanProgress, setScanProgress] = useState<number | null>(null)
  const [found, setFound] = useState<{ row: number; col: number }[]>([])
  const stopScan = useRef(false)
  const nextId = useRef(1)

  // Leaving the screen stops a running scan after the current address.
  useEffect(
    () => () => {
      stopScan.current = true
    },
    []
  )

  const record = (r: number, c: number, result: MotorResult) => {
    const attempt = { id: nextId.current++, row: r, col: c, result }
    setAttempts(prev => [attempt, ...prev].slice(0, 200))
  }

  const run = async (r: number, c: number) => {
    setRow(r)
    setCol(c)
    setIsRunning(true)
    const result = await VendingMachineAPI.testMotor(r, c)
    record(r, c, result)
    setIsRunning(false)
  }

  const scan = async () => {
    stopScan.current = false
    setFound([])
    setScanProgress(0)

    for (let r = 1; r <= XP.MAX_ROWS; r++) {
      for (let c = 1; c <= XP.MAX_COLS; c++) {
        if (stopScan.current) {
          setScanProgress(null)
          return
        }
        const result = await VendingMachineAPI.testMotor(r, c, SCAN_TIMEOUT_MS)
        record(r, c, result)
        if (result.outcome === 'success') {
          setFound(prev => [...prev, { row: r, col: c }])
        }
        setScanProgress((r - 1) * XP.MAX_COLS + c)
      }
    }
    setScanProgress(null)
  }

  const confirmScan = () => {
    alert({
      title: 'Сканировать все адреса?',
      message:
        'Будут проверены все 100 адресов (10 рядов × 10 колонок). Каждый подключённый мотор провернётся один раз и может выдать товар.',
      type: 'warning',
      positiveText: 'Сканировать',
      negativeText: 'Отмена',
      onPositivePress: scan
    })
  }

  const layout = VendingMachineAPI.getShelfLayout()
  const isScanning = scanProgress !== null
  const busy = isRunning || isScanning

  return (
    <Screen style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Тест моторов</Text>
        <Button
          variant="secondary"
          onPress={() => router.replace('/')}
          disabled={isScanning}
          style={styles.backButton}
        >
          Назад
        </Button>
      </View>

      <NumberPicker
        label="Ряд (байт D1)"
        value={row}
        onChange={setRow}
        disabled={busy}
      />
      <NumberPicker
        label="Колонка (байт D2)"
        value={col}
        onChange={setCol}
        disabled={busy}
      />

      <Button
        onPress={() => run(row, col)}
        isLoading={isRunning && !isScanning}
        disabled={busy}
      >
        {`Запустить: ряд ${row}, колонка ${col}`}
      </Button>

      {isScanning ? (
        <Button variant="secondary" onPress={() => (stopScan.current = true)}>
          {`Остановить скан (${scanProgress}/${XP.MAX_SLOTS})`}
        </Button>
      ) : (
        <Button variant="secondary" onPress={confirmScan} disabled={busy}>
          Сканировать все 100 адресов
        </Button>
      )}

      {found.length > 0 && (
        <View style={styles.picker}>
          <Text style={styles.label}>
            Рабочие адреса (нажмите, чтобы запустить снова)
          </Text>
          <View style={styles.chips}>
            {found.map(f => (
              <Pressable
                key={`${f.row}-${f.col}`}
                disabled={busy}
                onPress={() => run(f.row, f.col)}
                style={[styles.chip, styles.foundChip]}
              >
                <Text style={styles.chipText}>{`${f.row}·${f.col}`}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Text style={styles.label}>
        {layout
          ? `Схема аппарата (слот → ряд·колонка): ${layout
              .flatMap((shelf, r) =>
                shelf.map((slot, c) => `${slot}→${r + 1}·${c + 1}`)
              )
              .join(', ')}`
          : 'Схема полок аппарата не загружена — продажи невозможны'}
      </Text>

      <Text style={styles.label}>Журнал</Text>
      <ScrollView style={styles.log} contentContainerStyle={styles.logContent}>
        {attempts.length === 0 && (
          <Text style={styles.logEmpty}>Пока ничего не запускали</Text>
        )}
        {attempts.map(a => (
          <View key={a.id} style={styles.logRow}>
            <Text
              style={styles.logAddress}
            >{`Ряд ${a.row}, кол. ${a.col}`}</Text>
            <Text
              style={[
                styles.logResult,
                { color: OUTCOME_COLOR[a.result.outcome] }
              ]}
            >
              {describe(a.result)}
            </Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 16
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.navy
  },
  backButton: {
    height: 48
  },
  picker: {
    gap: 8
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.muted
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  chip: {
    minWidth: 48,
    height: 48,
    paddingHorizontal: 10,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.muted,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center'
  },
  chipActive: {
    backgroundColor: colors.magenta,
    borderColor: colors.magenta
  },
  foundChip: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft
  },
  chipText: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    color: colors.navy
  },
  chipTextActive: {
    color: colors.white
  },
  log: {
    flex: 1,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.blushDeep
  },
  logContent: {
    padding: 12,
    gap: 10
  },
  logEmpty: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.muted
  },
  logRow: {
    gap: 2
  },
  logAddress: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.navy
  },
  logResult: {
    fontFamily: fonts.semibold,
    fontSize: 15
  }
})

export default MotorTest
