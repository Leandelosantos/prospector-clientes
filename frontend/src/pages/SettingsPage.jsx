import { Typography } from '@mui/material';
import AppLayout from '../components/common/AppLayout';

const SettingsPage = () => (
  <AppLayout>
    <Typography variant="h5" fontWeight={700} mb={3}>
      Configuración
    </Typography>
    <Typography color="text.secondary">
      La configuración de sucursales y plantillas se implementa en Fase 4.
    </Typography>
  </AppLayout>
);

export default SettingsPage;
