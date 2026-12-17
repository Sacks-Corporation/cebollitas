import { Footer, type FooterProps } from './Footer'

export type FooterContainerProps = Omit<FooterProps, 'variant' | 'year'> & {
  variant?: FooterProps['variant']
  year?: number
}

export function FooterContainer({ variant = 'default', year, ...props }: FooterContainerProps) {
  return <Footer variant={variant} year={year ?? new Date().getFullYear()} {...props} />
}
