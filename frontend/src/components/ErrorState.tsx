import React from 'react';
import { Typography, Button, Box } from '@mui/material';
import { ErrorOutlineOutlined } from '@mui/icons-material';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'Ocurrió un error al cargar los datos',
  onRetry,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        px: 2,
        textAlign: 'center',
      }}
    >
      <ErrorOutlineOutlined sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Error
      </Typography>
      <Typography variant="body2" color="text.disabled" sx={{ mb: 3 }}>
        {message}
      </Typography>
      {onRetry && (
        <Button variant="outlined" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </Box>
  );
};

export default ErrorState;
