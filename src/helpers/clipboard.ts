import * as Clipboard from 'expo-clipboard'

/**
 * Menyalin teks ke papan klip perangkat.
 *
 * @param text - teks yang akan disalin.
 * @returns `true` bila teks berhasil disalin.
 */
export const copyText = async (text: string): Promise<boolean> => {
  try {
    await Clipboard.setStringAsync(text)

    return true
  } catch {
    return false
  }
}
