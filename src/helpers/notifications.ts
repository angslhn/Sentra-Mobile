export type PermissionTone = 'success' | 'danger' | 'warning'

/**
 * Menerjemahkan status izin notifikasi sistem menjadi label singkat.
 *
 * @param permission - status izin dari `expo-notifications`.
 * @returns label berbahasa Indonesia.
 */
export const notificationPermissionLabel = (permission: string): string => {
  if (permission === 'granted') return 'Diizinkan'
  if (permission === 'denied') return 'Ditolak'
  if (permission === 'undetermined') return 'Belum diatur'

  return permission
}

/**
 * Menentukan warna badge untuk status izin notifikasi.
 *
 * @param permission - status izin dari `expo-notifications`.
 * @returns nada badge semantik.
 */
export const notificationPermissionTone = (permission: string): PermissionTone => {
  if (permission === 'granted') return 'success'
  if (permission === 'denied') return 'danger'

  return 'warning'
}
