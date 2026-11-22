import { Alert } from '@/ui/alert'
import { useCallback, useState } from 'react'

type AlertOptions = {
  title?: string
  message?: string
  positiveText?: string
  negativeText?: string
  /** Kept for existing callers; every alert now uses the same look. */
  type?: 'default' | 'success' | 'error' | 'warning' | 'info'
  overlayClose?: boolean
  onPositivePress?: () => void
  onNegativePress?: () => void
}

let alert: (options: AlertOptions) => void

const AlertProvider = () => {
  const [visible, setVisible] = useState(false)
  const [options, setOptions] = useState<AlertOptions | null>(null)

  const showAlert = useCallback((opts: AlertOptions) => {
    setOptions(opts)
    setVisible(true)
  }, [])

  // bind global function
  alert = showAlert

  const handlePositive = () => {
    options?.onPositivePress?.()
    setVisible(false)
  }

  const handleNegative = () => {
    options?.onNegativePress?.()
    setVisible(false)
  }

  return (
    <Alert
      visible={visible}
      title={options?.title}
      message={options?.message}
      positiveText={options?.positiveText}
      negativeText={options?.negativeText}
      overlayClose={options?.overlayClose}
      onPositivePress={handlePositive}
      onNegativePress={handleNegative}
    />
  )
}

export { alert, AlertProvider }
