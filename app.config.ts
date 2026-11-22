import 'tsx/cjs'
import { ExpoConfig, ConfigContext } from 'expo/config'

// EAS project for builds and OTA updates. Run `eas init` under the vending-xp
// account and put the resulting project ID in EAS_PROJECT_ID (.env or EAS env).
const easProjectId = process.env.EAS_PROJECT_ID

module.exports = ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'vending-xp',
  slug: 'vending-xp',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'vending-xp',
  userInterfaceStyle: 'light',
  newArchEnabled: true,
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/images/icon.png',
      backgroundColor: '#FBF6F3'
    },
    edgeToEdgeEnabled: true,
    // Java package names can't contain hyphens.
    package: 'com.vendingxp.kiosk'
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#FBF6F3'
      }
    ],
    './plugins/withBootReceiver',
    [
      '@sentry/react-native/expo',
      {
        url: 'https://sentry.io/',
        project: 'vending-xp',
        organization: 'vending-xp'
      }
    ]
  ],
  experiments: {
    typedRoutes: true
  },
  extra: {
    router: {},
    ...(easProjectId ? { eas: { projectId: easProjectId } } : {})
  },
  owner: 'vending-xp',
  runtimeVersion: {
    policy: 'appVersion'
  },
  updates: {
    ...(easProjectId ? { url: `https://u.expo.dev/${easProjectId}` } : {}),
    enabled: Boolean(easProjectId),
    checkAutomatically: 'NEVER',
    fallbackToCacheTimeout: 0
  }
})
