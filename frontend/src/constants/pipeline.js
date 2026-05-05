export const PIPELINE_STATUS = {
  nuevo: { label: 'Nuevo', color: '#9e9e9e' },
  contactado: { label: 'Contactado', color: '#1976d2' },
  interesado: { label: 'Interesado', color: '#f9a825' },
  cliente: { label: 'Cliente', color: '#388e3c' },
  descartado: { label: 'Descartado', color: '#d32f2f' },
};

export const PIPELINE_STATUS_LIST = Object.entries(PIPELINE_STATUS).map(([value, meta]) => ({
  value,
  ...meta,
}));
