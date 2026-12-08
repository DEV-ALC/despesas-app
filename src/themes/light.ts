import { createTheme } from '@mui/material/styles'

export const lightTheme = createTheme({
  typography: {
    fontFamily: '"Public Sans", roboto, sans-serif',
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
    h1: {
      fontSize: 60,
      lineHeight: 0.86667,
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 48,
      lineHeight: 1.29167,
      letterSpacing: 0,
    },
    h3: {
      fontSize: 40,
      lineHeight: 1.2,
      letterSpacing: 0.25,
    },
    h4: {
      fontSize: 32,
      lineHeight: 1.25,
      letterSpacing: 0.25,
    },
    h5: {
      fontSize: 24,
      lineHeight: 1.33333,
      letterSpacing: 0,
    },
    h6: {
      fontSize: 20,
      fontWeight: 400,
      lineHeight: 1.2,
      letterSpacing: 0.25,
    },
    body1: {
      fontSize: 16,
      lineHeight: 1.25,
      letterSpacing: 0.5,
    },
    body2: {
      fontSize: 14,
      lineHeight: 1.5,
      letterSpacing: 0,
    },
    button: {
      lineHeight: 2,
      letterSpacing: 0.4,
    },
    caption: {
      fontSize: 12,
      lineHeight: 1.16667,
      letterSpacing: 0.4,
    },
    overline: {
      fontSize: 12,
      textTransform: 'uppercase',
      fontWeight: 600,
      lineHeight: 1.16667,
      letterSpacing: 1.2,
    },
    tooltip: {
      fontSize: 10,
      fontStyle: 'normal',
      fontWeight: 400,
      lineHeight: 1.4,
      letterSpacing: 0.4,
    },
  },
  palette: {
    primary: {
      light: '#4C7E9C',
      main: '#1D405A',
      dark: '#15324D',
      contrastText: '#FFF',
    },
    secondary: {
      light: '#F8F8F8',
      main: '#A1A1A1',
      dark: '#737373',
      contrastText: '#C2C2C2',
    },
    error: {
      light: '#F5CFD7',
      main: '#DB412C',
      contrastText: '#FFF',
    },
    success: {
      light: '#57AB27',
      main: '#418622',
      dark: '#1F6011',
      contrastText: '#FFF',
    },
    warning: {
      light: '#FCEFCF',
      main: '#E5B22D',
      dark: '#B57802',
      contrastText: '#FFF',
    },
    background: {
      default: '#ECEFED',
      paper: '#F6F7F4',
    },
    button: {
      light: '#E0ECF5',
      secondary: '#E8E8E8',
      confirm: '#57AB27',
    },
    highlight: {
      blue: '#1D405A',
      blueLight: '#E0ECF5',
      green: '#2E7D32',
      greenLight: '#DCFFD2',
      yellow: '#B57802',
      yellowLight: '#FCEFCF',
      red: '#DB412C',
      redLight: '#F5CFD7',
    },
    text: {
      primary: '#393939',
      secondary: '#848484',
      tertiary: '#A8A8A8',
      disabled: '#E0DFDF',
    },
  },
})
