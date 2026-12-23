import { Ionicons } from '@expo/vector-icons'
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'

import { Colors, Radius } from '@/constants/theme'
import { displayValue, formatNumber } from '@/helpers/format'
import {
  channelDirectionLabel,
  channelKindLabel,
  formatChannelName,
  formatChannelValueLabel,
} from '@/helpers/labels'
import { readChannelNumber } from '@/helpers/telemetry'

import { Sparkline } from './Sparkline'
import { AppText } from './ui/AppText'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { ToggleSwitch } from './ui/ToggleSwitch'

import type { ReactElement } from 'react'
import type { ViewStyle } from 'react-native'
import type { BadgeTone } from './ui/Badge'
import type { Channel, ChannelKind, DeviceState, TelemetryPoint } from '@/@types/api'

export type ChannelTileProps = {
  channel: Channel
  state: DeviceState | undefined
  value: unknown
  history: TelemetryPoint[]
  busy: boolean
  disabled: boolean
  onToggle: (channel: Channel, next: boolean) => void
  onPress: (channel: Channel) => void
  onSetStatus: (channel: Channel, value: string) => void
}

const KIND_TONE: Record<ChannelKind, BadgeTone> = {
  sensor: 'info',
  actuator: 'success',
  event: 'warning',
  status: 'accent',
}

const statusColor = (key: string, value: unknown): string => {
  const normalized = typeof value === 'string' ? value.trim().toLowerCase() : ''
  const lowerKey = key.trim().toLowerCase()

  if (
    (lowerKey.includes('api') || lowerKey.includes('kebakaran')) &&
    ['bahaya', 'kebakaran', 'terdeteksi'].includes(normalized)
  ) {
    return Colors.dangerText
  }

  if (lowerKey.includes('gempa') && ['getar', 'gempa'].includes(normalized)) {
    return Colors.dangerText
  }

  if (['aman', 'siap', 'selesai', 'normal', 'red', 'yellow', 'green'].includes(normalized)) {
    return lowerKey.includes('lampu') ? Colors.title : Colors.successText
  }

  return Colors.title
}

/**
 * Satu channel perangkat sebagai kartu interaktif sesuai konfigurasi widget.
 *
 * @param channel - metadata channel.
 * @param state - state terakhir channel (desired/reported).
 * @param value - nilai terbaru dari telemetri, bila ada.
 * @param history - riwayat telemetri terbaru lebih dulu.
 * @param busy - perintah untuk channel ini sedang dikirim.
 * @param disabled - kontrol dinonaktifkan (perangkat nonaktif).
 * @param onToggle - pengguna mengubah saklar aktuator.
 * @param onPress - pengguna menekan tombol event.
 * @param onSetStatus - pengguna memilih opsi override status.
 */
export const ChannelTile = ({
  channel,
  state,
  value,
  history,
  busy,
  disabled,
  onToggle,
  onPress,
  onSetStatus,
}: ChannelTileProps): ReactElement => {
  const current = value !== undefined ? value : state?.reported_value
  const reported = state?.reported_value
  const desired = state?.desired_value
  const pending = desired !== undefined && desired !== null && desired !== reported

  const currentText = (raw: unknown): string =>
    typeof raw === 'string'
      ? formatChannelValueLabel(channel.key, raw, channel.enum_labels)
      : displayValue(raw)

  const series = history
    .map((point: TelemetryPoint): number | undefined =>
      readChannelNumber(point.channels?.[channel.channel]),
    )
    .filter((item: number | undefined): item is number => item !== undefined)
    .reverse()

  const gaugePercent = (): number | null => {
    if (typeof current !== 'number') return null
    if (channel.min_value === null || channel.max_value === null) return null
    if (channel.max_value <= channel.min_value) return null

    const ratio = (current - channel.min_value) / (channel.max_value - channel.min_value)

    return Math.min(Math.max(ratio * 100, 0), 100)
  }

  const switchValue = pending ? desired === true : current === true
  const isHotSensor =
    channel.kind === 'sensor' &&
    channel.key.toLowerCase().includes('suhu') &&
    typeof current === 'number' &&
    current >= 50
  const percent = gaugePercent()
  const controlDisabled = disabled || busy

  return (
    <View style={[styles.card, channel.kind === 'actuator' && switchValue && styles.cardActive]}>
      <View style={styles.head}>
        <View style={styles.codePill}>
          <AppText variant="mono" color={Colors.cyan} style={styles.code}>
            {channel.channel}
          </AppText>
        </View>
        <AppText variant="section" style={styles.name} numberOfLines={1}>
          {formatChannelName(channel.key)}
        </AppText>
        {busy && <ActivityIndicator size="small" color={Colors.accent} />}
        <Badge tone={KIND_TONE[channel.kind]}>{channelKindLabel[channel.kind]}</Badge>
      </View>

      {channel.kind === 'sensor' && (
        <>
          <View style={styles.valueRow}>
            <AppText variant="display" color={isHotSensor ? Colors.dangerText : Colors.title} style={styles.value}>
              {typeof current === 'number' ? formatNumber(current) : '—'}
            </AppText>
            {channel.unit !== null && channel.unit.length > 0 && (
              <AppText variant="bodyStrong" color={Colors.muted} style={styles.unit}>
                {channel.unit}
              </AppText>
            )}
            {isHotSensor && (
              <Badge tone="danger" style={styles.hotBadge}>
                Suhu tinggi
              </Badge>
            )}
          </View>

          {channel.widget === 'gauge' && percent !== null && (
            <View style={styles.gaugeTrack}>
              <View style={[styles.gaugeFill, { width: `${percent}%` }]} />
            </View>
          )}

          {channel.widget === 'line_chart' && <Sparkline values={series} />}

          <View style={styles.sensorFoot}>
            <AppText variant="small">
              Min {channel.min_value === null ? '—' : formatNumber(channel.min_value)}
              {channel.unit !== null && channel.unit.length > 0 ? ` ${channel.unit}` : ''}
            </AppText>
            <AppText variant="small">
              Maks {channel.max_value === null ? '—' : formatNumber(channel.max_value)}
              {channel.unit !== null && channel.unit.length > 0 ? ` ${channel.unit}` : ''}
            </AppText>
          </View>
        </>
      )}

      {channel.kind === 'actuator' && (
        <>
          <View style={styles.actionRow}>
            <View style={styles.actionText}>
              <AppText
                variant="section"
                color={switchValue ? Colors.successText : Colors.muted}
                style={styles.actionValue}
              >
                {switchValue
                  ? (channel.true_label ?? 'Nyala')
                  : (channel.false_label ?? 'Mati')}
              </AppText>
              <AppText variant="small">Ketuk saklar untuk mengirim perintah.</AppText>
            </View>
            <ToggleSwitch
              value={switchValue}
              onValueChange={(next: boolean): void => onToggle(channel, next)}
              disabled={controlDisabled}
              accessibilityLabel={`${formatChannelName(channel.key)} ${switchValue ? 'nyala' : 'mati'}`}
            />
          </View>
          {pending && (
            <View style={styles.pendingRow}>
              <Ionicons name="time-outline" size={13} color={Colors.warningText} />
              <AppText variant="small" color={Colors.warningText}>
                Target {displayValue(desired)} — menunggu perangkat
              </AppText>
            </View>
          )}
        </>
      )}

      {channel.kind === 'event' && (
        <>
          <AppText variant="heading" style={styles.eventValue}>
            {current === undefined ? '—' : currentText(current)}
          </AppText>
          {channel.direction !== null && (
            <AppText variant="small">{channelDirectionLabel[channel.direction]}</AppText>
          )}
          {channel.direction !== null && channel.direction !== 'in' && (
            <Button
              label={busy ? 'Mengirim...' : (channel.true_label ?? 'Tekan')}
              icon="radio-button-on-outline"
              size="sm"
              onPress={(): void => onPress(channel)}
              loading={busy}
              disabled={disabled}
              style={styles.eventButton}
            />
          )}
        </>
      )}

      {channel.kind === 'status' && (
        <>
          <AppText
            variant="heading"
            color={statusColor(channel.key, current)}
            style={styles.statusValue}
          >
            {currentText(current)}
          </AppText>

          {(channel.enum_values ?? []).length > 0 ? (
            <>
              <View style={styles.options}>
                {(channel.enum_values ?? []).map((option: string): ReactElement => {
                  const selected = current === option

                  return (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityState={{ selected, disabled: controlDisabled }}
                      disabled={controlDisabled}
                      onPress={(): void => onSetStatus(channel, option)}
                      style={({ pressed }): (ViewStyle | false)[] => [
                        styles.option,
                        selected && styles.optionSelected,
                        pressed && { opacity: 0.75 },
                        controlDisabled && styles.optionDisabled,
                      ]}
                    >
                      <AppText
                        variant="smallStrong"
                        color={selected ? Colors.onAccent : Colors.text}
                        style={styles.optionText}
                      >
                        {formatChannelValueLabel(channel.key, option, channel.enum_labels)}
                      </AppText>
                    </Pressable>
                  )
                })}
              </View>
              <AppText variant="small" style={styles.optionHint}>
                Override manual, lalu otomatis kembali.
              </AppText>
            </>
          ) : (
            <AppText variant="small">Status terakhir perangkat.</AppText>
          )}
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    gap: 8,
  },
  cardActive: {
    borderColor: 'rgba(52, 211, 153, 0.42)',
    backgroundColor: '#0e1d2f',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codePill: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: Colors.borderGlass,
  },
  code: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  name: {
    flex: 1,
    fontSize: 15,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  value: {
    fontSize: 30,
    lineHeight: 36,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: 13,
  },
  hotBadge: {
    alignSelf: 'center',
    marginLeft: 2,
  },
  gaugeTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.field,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginTop: 2,
  },
  gaugeFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
  sensorFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
  },
  actionText: {
    flex: 1,
    gap: 2,
  },
  actionValue: {
    fontSize: 17,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 9,
    backgroundColor: Colors.warningBg,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.24)',
  },
  eventValue: {
    marginTop: 2,
  },
  eventButton: {
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  statusValue: {
    fontSize: 18,
    marginTop: 2,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  option: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: Colors.panelAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionSelected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionText: {
    fontSize: 12.5,
  },
  optionHint: {
    marginTop: 2,
  },
})

export default ChannelTile
