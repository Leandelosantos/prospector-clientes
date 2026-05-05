import { Typography } from '@mui/material';
import AppLayout from '../components/common/AppLayout';

const DashboardPage = () => (
  <AppLayout>
    <Typography variant="h5" fontWeight={700} mb={3}>
      Dashboard
    </Typography>
    <Typography color="text.secondary">
      Las métricas del pipeline se implementan en Fase 4.
    </Typography>
  </AppLayout>
);

export default DashboardPage;
