import { lightTheme } from '@/themes/light'
import { createTheme } from '@mui/material/styles'

export const darkTheme = createTheme(lightTheme, {
  palette: {
    mode: 'dark',
    primary: {
      light: '#83AFCB',
      main: '#6F9CB9',
      dark: '#446B85',
      contrastText: '#08131B',
    },
    secondary: {
      light: '#2D3944',
      main: '#84929E',
      dark: '#C0CAD2',
      contrastText: '#66737E',
    },
    background: {
      default: '#10171D',
      paper: '#19232C',
    },
    text: {
      primary: '#E7EDF2',
      secondary: '#A9B5BF',
      tertiary: '#82919D',
      disabled: '#596671',
    },
    divider: 'rgba(220, 232, 240, 0.12)',
    error: {
      light: '#5D2927',
      main: '#F0776A',
      contrastText: '#1B0D0C',
    },
    success: {
      light: '#27452C',
      main: '#82C66C',
      dark: '#A6DA96',
      contrastText: '#10200F',
    },
    warning: {
      light: '#4A3B1E',
      main: '#E5B953',
      dark: '#F0CB7B',
      contrastText: '#211808',
    },
    button: {
      light: '#253746',
      secondary: '#2D3943',
      confirm: '#82C66C',
    },
    highlight: {
      blue: '#83AFCB',
      blueLight: '#253746',
      green: '#82C66C',
      greenLight: '#27452C',
      yellow: '#E5B953',
      yellowLight: '#4A3B1E',
      red: '#F0776A',
      redLight: '#5D2927',
    },
    grey: {
      50: '#1D2831',
      100: '#25323C',
      200: '#34424D',
      300: '#43515C',
      400: '#5A6873',
      500: '#788590',
      600: '#9AA5AE',
      700: '#BAC3CA',
      800: '#D5DCE1',
      900: '#E9EEF1',
      A100: '#D5DCE1',
      A200: '#BAC3CA',
      A400: '#788590',
      A700: '#43515C',
    },
  },
})
