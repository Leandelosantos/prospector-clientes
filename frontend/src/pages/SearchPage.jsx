import { Typography } from '@mui/material';
import AppLayout from '../components/common/AppLayout';

const SearchPage = () => (
  <AppLayout>
    <Typography variant="h5" fontWeight={700} mb={3}>
      Búsqueda
    </Typography>
    <Typography color="text.secondary">
      La búsqueda por Google Places se implementa en Fase 2.
    </Typography>
  </AppLayout>
);

export default SearchPage;
