import { PitchField, type PitchFieldProps } from './PitchField'

export type PitchFieldContainerProps = PitchFieldProps

export function PitchFieldContainer(props: PitchFieldContainerProps) {
  return <PitchField {...props} />
}
