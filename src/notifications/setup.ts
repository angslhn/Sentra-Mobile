import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

export const ALERT_CHANNEL_ID = 'sentra-alerts'
export const SILENT_CHANNEL_ID = 'sentra-alerts-silent'

/**
 * Mengatur bagaimana notifikasi ditampilkan saat aplikasi sedang terbuka.
 * Dipanggil sekali dari root layout sebelum notifikasi dapat diterima.
 */
export const configureNotificationHandler = (): void => {
  Notifications.setNotificationHandler({
    handleNotification: async (): Promise<Notifications.NotificationBehavior> => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      priority: Notifications.AndroidNotificationPriority.MAX,
    }),
  })
}

/**
 * Membuat channel notifikasi Android untuk peringatan darurat dengan suara
 * dan varian senyap. Channel Android tidak dapat diubah suaranya setelah dibuat
 * pengguna, jadi kedua varian disiapkan sejak awal.
 */
export const ensureAndroidNotificationChannels = async (): Promise<void> => {
  if (Platform.OS !== 'android') return

  await Notifications.setNotificationChannelAsync(ALERT_CHANNEL_ID, {
    name: 'Peringatan Darurat Sentra',
    description: 'Notifikasi kebakaran dan getaran gempa dari perangkat Sentra.',
    importance: Notifications.AndroidImportance.MAX,
    sound: 'default',
    vibrationPattern: [0, 350, 180, 350],
    lightColor: '#FB7185',
    enableVibrate: true,
    enableLights: true,
    showBadge: true,
  })

  await Notifications.setNotificationChannelAsync(SILENT_CHANNEL_ID, {
    name: 'Peringatan Sentra (senyap)',
    description: 'Peringatan kebakaran dan gempa tanpa suara.',
    importance: Notifications.AndroidImportance.HIGH,
    sound: null,
    vibrationPattern: [0, 350, 180, 350],
    lightColor: '#FB7185',
    enableVibrate: true,
    enableLights: true,
    showBadge: true,
  })
}

/**
 * Meminta izin notifikasi bila belum diberikan. Di Android, channel dibuat
 * lebih dulu agar prompt izin Android 13+ tampil dengan benar.
 *
 * @returns status izin terbaru dari sistem operasi.
 */
export const requestNotificationPermission = async (): Promise<string> => {
  if (Platform.OS === 'web') return 'undetermined'

  await ensureAndroidNotificationChannels()

  const existing = await Notifications.getPermissionsAsync()

  if (existing.status === 'granted') return existing.status

  const requested = await Notifications.requestPermissionsAsync()

  return requested.status
}

/** Membaca status izin notifikasi saat ini tanpa memunculkan prompt. */
export const getNotificationPermissionStatus = async (): Promise<string> => {
  if (Platform.OS === 'web') return 'undetermined'

  const permissions = await Notifications.getPermissionsAsync()

  return permissions.status
}
