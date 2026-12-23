import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Colors, Layout } from '@/constants/theme'

import type { ReactElement, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import type { Edge } from 'react-native-safe-area-context'

export type ScreenProps = {
  children: ReactNode
  scroll?: boolean
  refreshing?: boolean
  onRefresh?: () => void
  edges?: Edge[]
  contentStyle?: StyleProp<ViewStyle>
}

const DEFAULT_EDGES: Edge[] = ['top', 'left', 'right']

/**
 * Kerangka layar Sentra dengan latar aurora gelap dan safe area.
 *
 * @param scroll - bungkus konten dengan ScrollView (default `true`).
 * @param refreshing - status tarik-untuk-menyegarkan pada ScrollView.
 * @param onRefresh - callback tarik-untuk-menyegarkan.
 * @param edges - sisi safe area yang dihindari; default atas, kiri, kanan.
 * @param contentStyle - gaya tambahan untuk wadah konten.
 */
export const Screen = ({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  edges = DEFAULT_EDGES,
  contentStyle,
}: ScreenProps): ReactElement => (
  <View style={styles.root}>
    <AuroraBackground />
    <SafeAreaView edges={edges} style={styles.safe}>
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh === undefined ? undefined : (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={Colors.accent}
                colors={[Colors.accent]}
                progressBackgroundColor={Colors.panel}
              />
            )
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.staticContent, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  </View>
)

/** Lapisan latar navy dengan cahaya biru/cyan dan grid tipis khas Deep Space IoT. */
const AuroraBackground = (): ReactElement => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <View style={[styles.blob, styles.blobTop]} />
    <View style={[styles.blob, styles.blobLeft]} />
    <View style={[styles.blob, styles.blobBottom]} />
    <View style={styles.halo} />
  </View>
)

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg,
    overflow: 'hidden',
  },
  flex: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: Layout.contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: Layout.screenPadding,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 16,
  },
  staticContent: {
    flex: 1,
    width: '100%',
    maxWidth: Layout.contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: Layout.screenPadding,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 16,
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
  blobTop: {
    width: 300,
    height: 300,
    top: -150,
    right: -110,
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
  },
  blobLeft: {
    width: 260,
    height: 260,
    top: 280,
    left: -150,
    backgroundColor: 'rgba(34, 211, 238, 0.09)',
  },
  blobBottom: {
    width: 280,
    height: 280,
    bottom: -160,
    right: -100,
    backgroundColor: 'rgba(59, 130, 246, 0.10)',
  },
  halo: {
    position: 'absolute',
    top: -40,
    left: -40,
    right: -40,
    height: 260,
    backgroundColor: 'rgba(56, 189, 248, 0.03)',
    borderBottomLeftRadius: 180,
    borderBottomRightRadius: 180,
  },
})

export default Screen
