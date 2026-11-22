import { colors, radii } from '@/ui/tokens'
import { StyleSheet, View } from 'react-native'
import { SvgXml } from 'react-native-svg'

// Kaspi's round mark, from assets/images/kaspi.svg (React Native can't load
// .svg files directly). Don't recolour or redraw it: Kaspi's brand guide
// ("Правила оформления элементов оплаты с Kaspi.kz") forbids changing their logos.
const KASPI_XML = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="33" fill="none" viewBox="0 0 32 33"><path fill="#ce1313" fill-rule="evenodd" d="M16.748 17.651c2.863.442 3.25 2.137 3.482 3.714l.038.269.027.183.14.928c.272 1.772.841 5.45.841 7.37 0 .48-.042.848-.12 1.05-.128.312-.502.611-1.019.86a16.3 16.3 0 0 1-3.905.475c-.143 0-.283-.007-.424-.011-.544-.155-.953-.413-1.17-.765-.654-1.065-.693-3.437-.706-6.209l-.002-.321-.005-.831c-.022-2.934-.04-5.464 1.026-6.372.413-.35 1-.465 1.796-.34m-6.244 6.389c.62-.035 1.02 3.017 1.1 5.332.056 1.612-.113 2.274-.384 2.512a15 15 0 0 1-.902-.332c-.198-.36-.349-.924-.445-1.664-.293-2.325-.038-5.807.63-5.848M26.062 28.6a2 2 0 0 1-.16.514 15 15 0 0 1-1.672 1.169c-.186.031-.351.01-.432-.127-.773-1.36-1.064-5.623-.315-5.994.976-.471 2.724 3.701 2.58 4.438M16.001.5c8.714 0 15.8 6.9 15.995 15.487l.004.297v.137a15.7 15.7 0 0 1-3.795 10.174c-.085-.043-.24-.183-.523-.604-.291-.424-2.807-4.296-2.807-8.733 0-.87 1.255-2.231 2.366-3.425.83-.899 1.617-1.746 1.906-2.412.37-.86.111-1.46-.297-1.663-.37-.181-.924-.05-1.314.642-.639 1.12-.843 1.328-1.775 2.077-.917.748-2.375 1.502-2.375.527 0-.527.812-1.72 1.213-2.555.41-.845-.032-1.457-.877-1.457-1.661 0-2.764 2.116-2.764 2.849 0 .732.356.836.356 1.69 0 .859-1.823 1.973-3.54 1.973-1.652 0-2.61-.334-3.008-1.277l-.05-.132-.115-.34c-.407-1.19-.7-2.053-1.208-2.955-.27-.477-.686-.807-1.047-1.098-.47-.366-.715-.703-.766-.954-.047-.25-.072-.719.733-1.801.803-1.077.916-1.89.514-2.31-.146-.149-.394-.244-.713-.244-.565 0-1.349.298-2.157 1.12C8.701 6.8 9.415 8.02 9.415 8.558s-.23.84-.984 1.568c-.76.733-1.022 1.36-1.108 3.885-.034 1.3-.263 2.049-.468 2.713-.178.582-.341 1.129-.35 1.919-.014.876.132 1.44.302 2.091.167.602.344 1.292.458 2.446.18 1.785.118 3.294-.211 4.836l-.088.386-.02.111c-.068.271-.148.6-.256.724C2.64 26.36 0 21.663 0 16.353 0 7.598 7.164.5 16 .5" clip-rule="evenodd"></path></svg>`

interface KaspiMarkProps {
  /** Height of the mark itself; the white plate adds clear space around it. */
  size?: number
}

/**
 * Kaspi mark on a white plate. Kaspi's guide puts the logo on a white plate
 * over coloured backgrounds, with clear space of at least 20% of its height.
 */
const KaspiMark = ({ size = 24 }: KaspiMarkProps) => {
  const plate = Math.round(size * 1.45)

  return (
    <View
      style={[
        styles.plate,
        {
          width: plate,
          height: plate,
          borderRadius: size >= 32 ? radii.sm : radii.sm / 2
        }
      ]}
    >
      <SvgXml xml={KASPI_XML} width={size} height={size * (33 / 32)} />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center'
  }
})

export { KaspiMark, type KaspiMarkProps }
