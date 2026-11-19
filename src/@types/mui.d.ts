import '@mui/material/styles'

declare module '@mui/material/styles' {
  interface Palette {
    button: {
      light: string
      secondary: string
      confirm: string
    }
    highlight: Highlight
  }

  interface PaletteOptions {
    button?: {
      light: string
      secondary: string
      confirm: string
    }
    highlight?: Highlight
  }

  interface Highlight {
    blue: string
    blueLight: string
    green: string
    greenLight: string
    yellow: string
    yellowLight: string
    red: string
    redLight: string
  }
  interface TypographyVariants {
    tooltip: React.CSSProperties
  }

  interface TypographyVariantsOptions {
    tooltip?: React.CSSProperties
  }

  interface TypeText {
    tertiary: string
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    tooltip: true
  }
}
