import React, { useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  FormHelperText,
  Box,
  Typography,
  Chip,
  CircularProgress,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { temaAPI, responsableAPI } from '../services/apiServices';
import SearchableSelect from './SearchableSelect';
import type { Tema } from '../types';
import { toast } from 'react-hot-toast';

const periodicidades = ['Mensual', 'Trimestral', 'Semestral', 'Anual'] as const;
const estados = ['Pendiente', 'En proceso', 'Finalizado'] as const;

const temaFormSchema = z.object({
  item: z.string().min(1, 'El item es requerido'),
  dimension: z.string().min(1, 'La dimensión es requerida'),
  politicaMIPG: z.string().min(1, 'La política MIPG es requerida'),
  proceso: z.string().min(1, 'El proceso es requerido'),
  tema: z.string().min(1, 'El tema es requerido'),
  itemControlCentro: z.string().min(1, 'El item de control centro es requerido'),
  nombre: z.string().min(1, 'El nombre del responsable es requerido'),
  correo: z.string().email('Correo inválido').min(1, 'El correo es requerido'),
  periodicidad: z.enum(periodicidades),
  estado: z.enum(estados),
  trimestre1: z.boolean(),
  trimestre2: z.boolean(),
  trimestre3: z.boolean(),
  trimestre4: z.boolean(),
});

type TemaFormData = z.infer<typeof temaFormSchema>;

const defaultValues: TemaFormData = {
  item: '',
  dimension: '',
  politicaMIPG: '',
  proceso: '',
  tema: '',
  itemControlCentro: '',
  nombre: '',
  correo: '',
  periodicidad: 'Mensual',
  estado: 'Pendiente',
  trimestre1: false,
  trimestre2: false,
  trimestre3: false,
  trimestre4: false,
};

interface Props {
  open: boolean;
  tema: Tema | null;
  onClose: () => void;
  onSuccess: () => void;
}

const TemaFormDialog: React.FC<Props> = ({ open, tema, onClose, onSuccess }) => {
  const isEditing = !!tema;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<TemaFormData>({
    resolver: zodResolver(temaFormSchema),
    defaultValues: tema ? {
      item: tema.item,
      dimension: tema.dimension,
      politicaMIPG: tema.politicaMIPG,
      proceso: tema.proceso,
      tema: tema.tema,
      itemControlCentro: tema.itemControlCentro,
      nombre: tema.nombre,
      correo: tema.correo,
      periodicidad: tema.periodicidad,
      estado: tema.estado,
      trimestre1: tema.trimestre1,
      trimestre2: tema.trimestre2,
      trimestre3: tema.trimestre3,
      trimestre4: tema.trimestre4,
    } : defaultValues,
  });

  const fetchResponsables = useCallback(async (query: string) => {
    const data = await responsableAPI.search(query);
    return data.map((r) => ({
      value: r.nombre,
      label: r.nombre,
      sublabel: `${r.cargo} - ${r.cedula}`,
    }));
  }, []);

  const createMutation = useMutation({
    mutationFn: (data: TemaFormData) => temaAPI.create(data),
    onSuccess: () => {
      toast.success('Tema creado correctamente');
      onSuccess();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Error al crear el tema');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: TemaFormData) => temaAPI.update(tema!._id, data),
    onSuccess: () => {
      toast.success('Tema actualizado correctamente');
      onSuccess();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Error al actualizar el tema');
    },
  });

  const onSubmit = async (data: TemaFormData) => {
    if (isEditing) {
      await updateMutation.mutateAsync(data);
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      onClose();
    }
  };

  const isMutating = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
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
          {isEditing ? 'Editar Tema' : 'Nuevo Tema'}
        </DialogTitle>
        <DialogContent dividers>
          <Box display="flex" flexDirection="column" gap={3}>
            {/* Información básica */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: 'primary.main' }}>
                Información Básica
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name="item"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Item"
                        fullWidth
                        size="small"
                        error={!!errors.item}
                        helperText={errors.item?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller name="nombre" control={control} render={({ field, fieldState }) => (
                    <SearchableSelect
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      label="Nombre Responsable"
                      placeholder="Buscar responsable..."
                      error={fieldState.error?.message}
                      fetchOptions={fetchResponsables}
                    />
                  )} />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name="correo"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Correo"
                        fullWidth
                        size="small"
                        error={!!errors.correo}
                        helperText={errors.correo?.message}
                        type="email"
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Clasificación */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: 'primary.main' }}>
                Clasificación
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name="dimension"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Dimensión"
                        fullWidth
                        size="small"
                        error={!!errors.dimension}
                        helperText={errors.dimension?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name="politicaMIPG"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Política MIPG"
                        fullWidth
                        size="small"
                        error={!!errors.politicaMIPG}
                        helperText={errors.politicaMIPG?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name="proceso"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Proceso"
                        fullWidth
                        size="small"
                        error={!!errors.proceso}
                        helperText={errors.proceso?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Detalles */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: 'primary.main' }}>
                Detalles
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name="tema"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Tema"
                        fullWidth
                        size="small"
                        multiline
                        rows={2}
                        error={!!errors.tema}
                        helperText={errors.tema?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name="itemControlCentro"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Item Control Centro"
                        fullWidth
                        size="small"
                        error={!!errors.itemControlCentro}
                        helperText={errors.itemControlCentro?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Periodicidad y Estado */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: 'primary.main' }}>
                Configuración
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name="periodicidad"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth size="small" error={!!errors.periodicidad}>
                        <InputLabel>Periodicidad</InputLabel>
                        <Select {...field} label="Periodicidad">
                          {periodicidades.map((p) => (
                            <MenuItem key={p} value={p}>{p}</MenuItem>
                          ))}
                        </Select>
                        {errors.periodicidad && (
                          <FormHelperText>{errors.periodicidad.message}</FormHelperText>
                        )}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name="estado"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth size="small" error={!!errors.estado}>
                        <InputLabel>Estado</InputLabel>
                        <Select {...field} label="Estado">
                          {estados.map((e) => (
                            <MenuItem key={e} value={e}>
                              <Chip
                                label={e}
                                size="small"
                                color={
                                  e === 'Pendiente' ? 'warning' :
                                  e === 'En proceso' ? 'info' : 'success'
                                }
                                sx={{ fontWeight: 500 }}
                              />
                            </MenuItem>
                          ))}
                        </Select>
                        {errors.estado && (
                          <FormHelperText>{errors.estado.message}</FormHelperText>
                        )}
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }} />
              </Grid>
            </Box>

            {/* Trimestres */}
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'primary.main' }}>
                Trimestres
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Selecciona los trimestres en los que aplica este tema
              </Typography>
              <Grid container spacing={1}>
                {([
                  { name: 'trimestre1', label: 'T1 - Ene/Mar' },
                  { name: 'trimestre2', label: 'T2 - Abr/Jun' },
                  { name: 'trimestre3', label: 'T3 - Jul/Sep' },
                  { name: 'trimestre4', label: 'T4 - Oct/Dic' },
                ] as const).map((trimestre) => (
                  <Grid key={trimestre.name}>
                    <Controller
                      name={trimestre.name as 'trimestre1' | 'trimestre2' | 'trimestre3' | 'trimestre4'}
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={field.value}
                              onChange={field.onChange}
                              size="small"
                            />
                          }
                          label={trimestre.label}
                          sx={{ mx: 0, mr: 2, '& .MuiTypography-root': { fontSize: '0.875rem' } }}
                        />
                      )}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={handleClose}
            disabled={isMutating}
            sx={{ textTransform: 'none' }}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isMutating}
            startIcon={isMutating ? <CircularProgress size={16} /> : undefined}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {isMutating ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TemaFormDialog;
