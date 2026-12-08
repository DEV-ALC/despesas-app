import { useNavigate } from 'react-router'

import DespesasFixasPanel from '@/modules/despesas/components/despesas-fixas-panel'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import { Box, Button, Typography } from '@mui/material'

const DespesasFixasPage = () => {
  const navigate = useNavigate()

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 850, mx: 'auto' }}>
      <Button
        startIcon={<ArrowBackOutlinedIcon />}
        onClick={() => void navigate(AppRoutePath.DESPESAS)}
        sx={{ mb: 2 }}
      >
        Voltar para despesas do mês
      </Button>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
        Despesas fixas
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Cadastre aqui as despesas que se repetem. Ao abrir um novo mês, elas serão copiadas para
        ele.
      </Typography>
      <DespesasFixasPanel />
    </Box>
  )
}

export default DespesasFixasPage
