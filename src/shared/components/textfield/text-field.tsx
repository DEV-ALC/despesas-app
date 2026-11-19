import { TextField, TextFieldProps, useTheme } from '@mui/material'

type InputTextProps = TextFieldProps

export function InputText(props: InputTextProps) {
  const theme = useTheme()

  return (
    <TextField
      {...props}
      fullWidth
      sx={{
        ...props.sx,
        '& .MuiOutlinedInput-root': {
          '& fieldset': {
            borderColor: theme.palette.secondary.main,
          },
          '&.Mui-focused fieldset': {
            borderColor: theme.palette.secondary.dark,
          },

          '&.Mui-disabled': {
            backgroundColor: theme.palette.secondary.light,
            '& fieldset': {
              borderColor: theme.palette.secondary.main,
            },
          },
        },
        '& .MuiInputBase-input': {
          color: theme.palette.secondary.dark,

          '&.Mui-disabled': {
            color: theme.palette.secondary.contrastText,
            WebkitTextFillColor: theme.palette.secondary.contrastText,
          },
        },

        '& .MuiInputLabel-root': {
          color: theme.palette.secondary.main,
          '&.Mui-disabled': {
            color: theme.palette.secondary.main,
          },
        },
      }}
    />
  )
}
