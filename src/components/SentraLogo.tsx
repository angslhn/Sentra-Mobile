import { StyleSheet, View } from 'react-native'
import { SvgXml } from 'react-native-svg'

import type { ReactElement } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

/** Artwork logo Sentra dari `sentra-web/public/favicon.svg` tanpa metadata. */
export const SENTRA_LOGO_XML = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 68 574 606" role="img" aria-label="Logo Sentra">
  <defs>
    <linearGradient id="a" gradientUnits="userSpaceOnUse" x1="101" y1="300" x2="595" y2="220">
      <stop offset="0" stop-color="#2557d6"/>
      <stop offset="1" stop-color="#0fa8cc"/>
    </linearGradient>
    <linearGradient id="b" gradientUnits="userSpaceOnUse" x1="101" y1="520" x2="595" y2="450">
      <stop offset="0" stop-color="#1e3fa8"/>
      <stop offset="1" stop-color="#1290b8"/>
    </linearGradient>
    <linearGradient id="n" gradientUnits="userSpaceOnUse" x1="147" y1="500" x2="547" y2="200">
      <stop offset="0" stop-color="#4b8bf5"/>
      <stop offset="1" stop-color="#3ee6ea"/>
    </linearGradient>
  </defs>
  <path fill="url(#b)" d="M101 410 347 268 595 410V520L347 662 101 520Z"/>
  <path fill="url(#a)" d="M347 80 595 222V332L347 473 101 332V222Z"/>
  <path fill="#fff" d="M347 190 492 272 347 355 203 272ZM347 390 492 470 347 550 203 470Z"/>
  <g fill="#8cc4f5" opacity=".3">
    <path d="M73 368 170 312 262 366 165 422Z"/>
    <path d="M432 366 524 312 620 368 528 422Z"/>
  </g>
  <g fill="none" stroke="url(#n)" stroke-width="10">
    <path d="M254 271 347 218 440 271M283 291 347 254 411 291M254 455 347 508 440 455M283 435 347 472 411 435"/>
    <path stroke-width="8" d="M170 368 212 393M524 368 482 393"/>
  </g>
  <g fill="none" stroke="url(#n)" stroke-width="9" stroke-linecap="round">
    <path d="M147 251 347 137 547 251 347 372 147 491 347 603 547 491 347 372 147 251"/>
  </g>
  <g fill="url(#n)">
    <circle cx="347" cy="137" r="20"/>
    <circle cx="147" cy="251" r="20"/>
    <circle cx="547" cy="251" r="20"/>
    <circle cx="147" cy="491" r="20"/>
    <circle cx="547" cy="491" r="20"/>
    <circle cx="347" cy="603" r="20"/>
    <circle cx="347" cy="372" r="30"/>
  </g>
</svg>
`

export type SentraLogoProps = {
  size?: number
  style?: StyleProp<ViewStyle>
}

/**
 * Logo Sentra berbasis SVG yang tajam di semua kepadatan layar.
 *
 * @param size - lebar dan tinggi logo dalam poin, default 64.
 */
export const SentraLogo = ({ size = 64, style }: SentraLogoProps): ReactElement => (
  <View style={[{ width: size, height: size }, styles.align, style]}>
    <SvgXml xml={SENTRA_LOGO_XML} width={size} height={size} />
  </View>
)

const styles = StyleSheet.create({
  align: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default SentraLogo
