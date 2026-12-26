import { es } from '../../i18n/es'
import { BrandLogo, type BrandLogoSize } from './BrandLogo'

export type BrandLogoContainerProps = {
  size?: BrandLogoSize
  showWordmark?: boolean
  className?: string
  markClassName?: string
  wordmarkClassName?: string
}

export function BrandLogoContainer({ size = 'sm', showWordmark = true, ...props }: BrandLogoContainerProps) {
  return <BrandLogo size={size} showWordmark={showWordmark} name={es.brandName} tagline={es.brandTagline} {...props} />
}
