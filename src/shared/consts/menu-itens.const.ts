import { AppRoutePath } from '@/shared/enums/routes.enum'
import { MenuItem } from '@/shared/models/menu-item.model'
import { lightTheme } from '@/themes/light'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'

export const menuItems: MenuItem[] = [
  {
    label: 'Despesas',
    icon: ReceiptLongOutlinedIcon,
    href: AppRoutePath.DESPESAS,
    iconColor: lightTheme.palette.highlight.blue,
    backgroundColor: lightTheme.palette.highlight.blueLight,
    disabled: false,
  },
  {
    label: 'Cartão',
    icon: CreditCardOutlinedIcon,
    href: AppRoutePath.CARTAO,
    iconColor: lightTheme.palette.highlight.yellow,
    backgroundColor: lightTheme.palette.highlight.yellowLight,
    disabled: false,
  },
  {
    label: 'Entradas',
    icon: AccountBalanceWalletOutlinedIcon,
    href: AppRoutePath.ENTRADAS,
    iconColor: lightTheme.palette.highlight.green,
    backgroundColor: lightTheme.palette.highlight.greenLight,
    disabled: false,
  },
  {
    label: 'Conta',
    icon: AccountCircleOutlinedIcon,
    href: AppRoutePath.ACCOUNT,
    iconColor: lightTheme.palette.primary.main,
    backgroundColor: lightTheme.palette.button.light,
    disabled: false,
  },
]
