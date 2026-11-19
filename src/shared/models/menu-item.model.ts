import { ElementType } from 'react'

import { SvgIconProps } from '@mui/material'

export type MenuItem = {
  label: string
  icon: ElementType<SvgIconProps>
  href: string
  iconColor: string
  backgroundColor: string
  disabled: boolean
}
