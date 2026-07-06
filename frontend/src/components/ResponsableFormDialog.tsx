import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Box,
  Typography,
  CircularProgress,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { responsableAPI } from '../services/apiServices';
import type { Responsable } from '../types';
import { toast } from 'react-hot-toast';

const formSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  cedula: z.string().min(1, 'La cédula es requerida'),
  cargo: z.string().min(1, 'El cargo es requerido'),
  categoria: z.string().min(1, 'La categoría es requerida'),
});

type FormData = z.infer<typeof formSchema>;

const defaultValues: FormData = { nombre: '', cedula: '', cargo: '', categoria: '' };

interface Props {
  open: boolean;
  responsable: Responsable | null;
  onClose: () => void;
  onSuccess: () => void;
}

const ResponsableFormDialog: React.FC<Props> = ({ open, responsable, onClose, onSuccess }) => {
  const isEditing = !!responsable;

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: responsable
      ? { nombre: responsable.nombre, cedula: responsable.cedula, cargo: responsable.cargo, categoria: responsable.categoria }
      : defaultValues,
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => responsableAPI.create(data),
    onSuccess: () => { toast.success('Responsable creado correctamente'); onSuccess(); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Error al crear'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => responsableAPI.update(responsable!._id, data),
    onSuccess: () => { toast.success('Responsable actualizado correctamente'); onSuccess(); },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Error al actualizar'),
  });

  const onSubmit = async (data: FormData) => {
    if (isEditing) await updateMutation.mutateAsync(data);
    else await createMutation.mutateAsync(data);
  };

  const handleClose = () => { reset(); onClose(); };
  const isMutating = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth
      slotProps={{
        paper: {
          component: motion.div,
          initial: { opacity: 0, scale: 0.95 },
          animate: { opacity: 1, scale: 1 },
          transition: { duration: 0.2 },
        },
      }}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {isEditing ? 'Editar Responsable' : 'Nuevo Responsable'}
        </DialogTitle>
        <DialogContent dividers>
          <Box display="flex" flexDirection="column" gap={3}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
              Datos del Responsable
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <Controller
                  name="nombre"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Nombre completo" fullWidth size="small"
                      error={!!errors.nombre} helperText={errors.nombre?.message} />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="cedula"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Cédula" fullWidth size="small"
                      error={!!errors.cedula} helperText={errors.cedula?.message} />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="cargo"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Cargo" fullWidth size="small"
                      error={!!errors.cargo} helperText={errors.cargo?.message} />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Controller
                  name="categoria"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Categoría" fullWidth size="small"
                      error={!!errors.categoria} helperText={errors.categoria?.message} />
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={isMutating} sx={{ textTransform: 'none' }}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={isMutating}
            startIcon={isMutating ? <CircularProgress size={16} /> : undefined}
            sx={{ textTransform: 'none', fontWeight: 600 }}>
            {isMutating ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ResponsableFormDialog;
