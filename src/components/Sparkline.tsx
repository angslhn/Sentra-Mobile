import { useId, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg'

import { Colors } from '@/constants/theme'

import { AppText } from './ui/AppText'

import type { ReactElement } from 'react'
import type { LayoutChangeEvent } from 'react-native'

export type SparklineProps = {
  values: number[]
  height?: number
}

const PADDING = 5

/**
 * Grafik garis mini untuk riwayat nilai sensor numerik.
 *
 * @param values - deret nilai terurut dari lama ke baru.
 * @param height - tinggi area grafik, default 56.
 */
export const Sparkline = ({ values, height = 56 }: SparklineProps): ReactElement => {
  const [width, setWidth] = useState(0)
  const gradientId = `spark-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  const handleLayout = (event: LayoutChangeEvent): void => {
    const next = Math.round(event.nativeEvent.layout.width)

    if (next !== width) setWidth(next)
  }

  const renderChart = (): ReactElement => {
    if (values.length < 2 || width <= 0) {
      return (
        <View style={[styles.placeholder, { height }]}>
          <AppText variant="small" style={styles.placeholderText}>
            {values.length === 1
              ? 'Grafik menunggu data berikutnya'
              : 'Belum ada riwayat untuk grafik'}
          </AppText>
        </View>
      )
    }

    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || Math.max(Math.abs(max), 1)
    const usableWidth = width - PADDING * 2
    const usableHeight = height - PADDING * 2
    const step = usableWidth / (values.length - 1)

    const points = values.map((value: number, index: number) => ({
      x: PADDING + index * step,
      y: PADDING + (1 - (value - min) / span) * usableHeight,
    }))

    const linePath = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
      .join(' ')
    const last = points[points.length - 1]
    const first = points[0]
    const areaPath = `${linePath} L${last.x.toFixed(1)} ${(height - PADDING).toFixed(1)} L${first.x.toFixed(1)} ${(height - PADDING).toFixed(1)} Z`

    return (
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Colors.accent} stopOpacity="0.32" />
            <Stop offset="1" stopColor={Colors.accent} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill={`url(#${gradientId})`} />
        <Path
          d={linePath}
          stroke={Colors.accent}
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={last.x} cy={last.y} r={3.2} fill={Colors.cyan} stroke={Colors.bg} strokeWidth={1.5} />
      </Svg>
    )
  }

  return (
    <View style={styles.container} onLayout={handleLayout}>
      {renderChart()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: 8,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    backgroundColor: 'rgba(7, 13, 24, 0.35)',
  },
  placeholderText: {
    fontSize: 11.5,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
})

export default Sparkline
