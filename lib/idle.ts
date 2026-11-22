import { useEffect, useRef } from 'react'

type Listener = () => void

const listeners = new Set<Listener>()

/**
 * Report customer activity. Called from the root view's onTouchStart; modals
 * render in their own window, so their content calls it too.
 */
export const notifyActivity = () => {
  listeners.forEach(listener => listener())
}

/** Calls `onIdle` once after `timeoutMs` without any touch. */
export const useIdleTimer = (timeoutMs: number, onIdle: () => void) => {
  const onIdleRef = useRef(onIdle)
  onIdleRef.current = onIdle

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined

    const restart = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => onIdleRef.current(), timeoutMs)
    }

    restart()
    listeners.add(restart)

    return () => {
      listeners.delete(restart)
      if (timer) clearTimeout(timer)
    }
  }, [timeoutMs])
}
