import { Typography } from '@mui/material';
import AppLayout from '../components/common/AppLayout';

const ProspectsPage = () => (
  <AppLayout>
    <Typography variant="h5" fontWeight={700} mb={3}>
      Prospectos
    </Typography>
    <Typography color="text.secondary">
      La tabla de prospectos con filtros y pipeline se implementa en Fase 2.
    </Typography>
  </AppLayout>
);

export default ProspectsPage;
