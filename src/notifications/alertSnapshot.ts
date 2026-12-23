import { detectDeviceAlerts } from '@/helpers/alerts'
import * as ChannelService from '@/services/channel'
import * as DeviceService from '@/services/device'

import type { DetectedAlert } from '@/helpers/alerts'

export type AlertSnapshot = {
  detected: DetectedAlert[]
  deviceCount: number
  scannedAt: string
}

/**
 * Mengambil perangkat aktif beserta channel, state, dan telemetri terbaru,
 * lalu mendeteksi peringatan kebakaran/gempa dari seluruh perangkat.
 *
 * @returns daftar peringatan aktif dan metadata pemindaian.
 */
export const loadAlertSnapshot = async (): Promise<AlertSnapshot> => {
  const devices = await DeviceService.list()
  const activeDevices = devices.filter((device): boolean => device.is_active)

  const perDevice = await Promise.all(
    activeDevices.map(async (device) => {
      const [channels, states, telemetry] = await Promise.all([
        ChannelService.list(device.device_id),
        DeviceService.states(device.device_id),
        DeviceService.telemetry(device.device_id, { limit: 20 }),
      ])

      return detectDeviceAlerts({ device, channels, states, telemetry })
    }),
  )

  return {
    detected: perDevice.flat(),
    deviceCount: activeDevices.length,
    scannedAt: new Date().toISOString(),
  }
}
