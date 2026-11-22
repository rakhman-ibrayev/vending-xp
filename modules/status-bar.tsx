import { ExitModal } from '@/modules/exit-modal'
import { HelpModal } from '@/modules/help-modal'
import { LANGUAGE_LABELS, LANGUAGES, useI18n } from '@/lib/i18n'
import { colors, fonts, radii, Text } from '@/ui'
import { useNetworkState } from 'expo-network'
import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

/** Tap the clock this many times in a row to open the technician exit modal. */
const EXIT_TAP_COUNT = 3
/** Longest pause between taps that still counts as "in a row". */
const EXIT_TAP_GAP_MS = 700

const formatTime = (date: Date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`

/** Top bar of every screen: language switch, help, and the clock. */
const StatusBar = ({ dark = false }: { dark?: boolean }) => {
  const { language, setLanguage } = useI18n()
  const { isConnected } = useNetworkState()
  const [time, setTime] = useState(() => formatTime(new Date()))
  const [isExitModalOpen, setIsExitModalOpen] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  // Counted on raw touch events rather than Pressable: they stay bound to the
  // view the touch started on however much a jittery kiosk screen reports the
  // finger moving, and the modal opens on lift, never mid-gesture.
  const tapTimes = useRef<number[]>([])

  const handleClockTouchEnd = () => {
    const now = Date.now()
    const last = tapTimes.current[tapTimes.current.length - 1]

    // A pause longer than the allowed gap starts a new sequence.
    tapTimes.current =
      last !== undefined && now - last <= EXIT_TAP_GAP_MS
        ? [...tapTimes.current, now]
        : [now]

    if (tapTimes.current.length >= EXIT_TAP_COUNT) {
      tapTimes.current = []
      setIsExitModalOpen(true)
    }
  }

  useEffect(() => {
    const timer = setInterval(() => setTime(formatTime(new Date())), 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <View style={styles.container}>
      <View style={styles.languages}>
        {LANGUAGES.map(lang => {
          const isActive = lang === language

          return (
            <Pressable
              key={lang}
              onPress={() => setLanguage(lang)}
              style={[styles.language, isActive && styles.languageActive]}
              hitSlop={6}
            >
              <Text
                variant="small"
                color={isActive ? colors.white : colors.navy}
                style={styles.languageText}
              >
                {LANGUAGE_LABELS[lang]}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <View style={styles.right}>
        <Pressable
          onPress={() => setIsHelpOpen(true)}
          style={styles.helpButton}
          hitSlop={6}
          accessibilityLabel="?"
        >
          <Text variant="action" style={styles.helpText}>
            ?
          </Text>
        </Pressable>

        {/* Generous padding: the clock is also the technician's tap target. */}
        <View onTouchEnd={handleClockTouchEnd} style={styles.clock}>
          <View
            style={[
              styles.networkDot,
              { backgroundColor: isConnected ? colors.success : colors.danger }
            ]}
          />
          <Text variant="label" color={dark ? colors.white : colors.navy}>
            {time}
          </Text>
        </View>
      </View>

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      <ExitModal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  languages: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.white
  },
  language: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radii.pill
  },
  languageActive: {
    backgroundColor: colors.navy
  },
  languageText: {
    fontFamily: fonts.semibold
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  helpButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center'
  },
  helpText: {
    fontSize: 24,
    lineHeight: 30
  },
  clock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 4
  },
  networkDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  }
})

export { StatusBar }
