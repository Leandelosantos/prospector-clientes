import { Skeleton, Stack } from '@mui/material';

const SkeletonTable = ({ rows = 5 }) => (
  <Stack spacing={1}>
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} variant="rectangular" height={52} sx={{ borderRadius: 1 }} />
    ))}
  </Stack>
);

export default SkeletonTable;
