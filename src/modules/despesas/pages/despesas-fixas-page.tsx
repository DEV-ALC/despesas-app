import { useNavigate } from 'react-router'

import DespesasFixasPanel from '@/modules/despesas/components/despesas-fixas-panel'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import { Box, Button } from '@mui/material'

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
      <DespesasFixasPanel />
    </Box>
  )
}

export default DespesasFixasPage
