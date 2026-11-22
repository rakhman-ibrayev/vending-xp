import * as Sentry from '@sentry/react-native'
import type { LogLevel } from './types'

// In development builds, mirror everything to the console so serial TX/RX and
// vend results show up in Metro / logcat even without a Sentry DSN.
const devLog = (
  level: string,
  category: string,
  message: string,
  data?: unknown
) => {
  if (!__DEV__) return
  const line = `[${category}] ${message}`
  const log =
    level === 'error' || level === 'fatal'
      ? console.error
      : level === 'warning'
        ? console.warn
        : console.log
  if (data === undefined) log(line)
  else log(line, JSON.stringify(data))
}

/**
 * Base logger class - all Sentry calls happen here only
 */
export abstract class BaseLogger {
  protected abstract readonly category: string

  protected breadcrumb(
    message: string,
    level: LogLevel = 'info',
    data?: Record<string, any>
  ): void {
    devLog(level, this.category, message, data)
    Sentry.addBreadcrumb({
      category: this.category,
      message,
      level: level as Sentry.Breadcrumb['level'],
      data
    })
  }

  protected captureError(
    error: Error,
    level: Sentry.SeverityLevel = 'error',
    tags?: Record<string, string>,
    contexts?: Record<string, any>
  ): void {
    devLog(level, this.category, error.message, { tags, contexts })
    const mergedTags = { ...tags, category: this.category }
    Sentry.captureException(error, { level, tags: mergedTags, contexts })
  }

  protected captureMessage(
    message: string,
    level: Sentry.SeverityLevel = 'info',
    tags?: Record<string, string>,
    contexts?: Record<string, any>
  ): void {
    devLog(level, this.category, message, { tags, contexts })
    const mergedTags = { ...tags, category: this.category }
    Sentry.captureMessage(message, { level, tags: mergedTags, contexts })
  }
}
