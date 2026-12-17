import { CSSProperties } from '@mui/styles'

export interface GradientPickerProps {
  pickerBgColor: string
  title?: string
  index?: number
  isGradient?: boolean
  album?: {
    enabled: boolean
    followsGlobal?: boolean
    gradient?: string
    toggle: (enabled: boolean) => void
    useGlobal?: () => void
  }
  wrapperStyle?: CSSProperties
  colors?: any
  handleAddGradient?: any
  sendColorToVirtuals?: any
  showHex?: boolean
}
