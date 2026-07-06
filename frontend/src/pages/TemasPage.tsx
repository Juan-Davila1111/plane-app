import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  IconButton,
  Chip,
  Tooltip,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  InputAdornment,
  useTheme,
  DialogActions,
  DialogContent,
  DialogTitle,
  Dialog,
} from '@mui/material';
import {
  Search,
  Visibility,
  Edit,
  Delete,
  Add,
  FilterList,
  Clear,
  Assignment,
  PendingActions,
  Sync,
  CheckCircle,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { temaAPI } from '../services/apiServices';
import { useDebounce } from '../hooks/useDebounce';
import ConfirmDialog from '../components/ConfirmDialog';
import PageLoader from '../components/PageLoader';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import type { Tema, TemaFilters } from '../types';
import { toast } from 'react-hot-toast';
import TemaFormDialog from '../components/TemaFormDialog';

const ESTADOS = ['Pendiente', 'En proceso', 'Finalizado'] as const;
const PERIODICIDADES = ['Mensual', 'Trimestral', 'Semestral', 'Anual'] as const;
const getEstadoColor = (estado: string): 'warning' | 'info' | 'success' | 'default' => {
  switch (estado) {
    case 'Pendiente': return 'warning';
    case 'En proceso': return 'info';
    case 'Finalizado': return 'success';
    default: return 'default';
  }
};

const initialFilters: TemaFilters = {
  dimension: '',
  politicaMIPG: '',
  proceso: '',
  estado: '',
  periodicidad: '',
  q: '',
};

const TemasPage: React.FC = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();

  // Paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Búsqueda y filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<TemaFilters>(initialFilters);
  const [showFilters, setShowFilters] = useState(false);
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Diálogos
  const [openForm, setOpenForm] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [openDelete, setOpenDelete] = useState<string | null>(null);
  const [selectedTema, setSelectedTema] = useState<Tema | null>(null);

  // Query params
  const queryParams = useMemo(() => {
    const params: Record<string, any> = {
      page: page + 1,
      limit: rowsPerPage,
    };
    if (debouncedSearch) params.q = debouncedSearch;
    if (filters.dimension) params.dimension = filters.dimension;
    if (filters.politicaMIPG) params.politicaMIPG = filters.politicaMIPG;
    if (filters.proceso) params.proceso = filters.proceso;
    if (filters.estado) params.estado = filters.estado;
    if (filters.periodicidad) params.periodicidad = filters.periodicidad;
    return params;
  }, [page, rowsPerPage, debouncedSearch, filters]);

  // Queries
  const { data: temasData, isLoading, isError, refetch } = useQuery({
    queryKey: ['temas', queryParams],
    queryFn: () => temaAPI.getAll(queryParams),
  });

  // Extraer valores únicos para filtros
  const uniqueValues = useMemo(() => {
    if (!temasData?.data) return { dimensiones: [], politicas: [], procesos: [] };
    return {
      dimensiones: [...new Set(temasData.data.map((t) => t.dimension))] as string[],
      politicas: [...new Set(temasData.data.map((t) => t.politicaMIPG))] as string[],
      procesos: [...new Set(temasData.data.map((t) => t.proceso))] as string[],
    };
  }, [temasData]);

  // Mutations
  const deleteMutation = useMutation({
    mutationFn: (id: string) => temaAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['temas'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Tema eliminado correctamente');
      setOpenDelete(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Error al eliminar el tema');
    },
  });

  // Handlers
  const handleChangePage = (_event: unknown, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handleFilterChange = (field: keyof TemaFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(0);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setSearchQuery('');
    setPage(0);
  };

  const handleOpenCreate = () => {
    setSelectedTema(null);
    setOpenForm(true);
  };

  const handleOpenEdit = (tema: Tema) => {
    setSelectedTema(tema);
    setOpenForm(true);
  };

  const handleOpenView = (tema: Tema) => {
    setSelectedTema(tema);
    setOpenView(true);
  };

  const handleFormSuccess = useCallback(() => {
    setOpenForm(false);
    setSelectedTema(null);
    queryClient.invalidateQueries({ queryKey: ['temas'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
  }, [queryClient]);

  const hasActiveFilters = Object.values(filters).some((v) => v !== '') || debouncedSearch !== '';

  return (
    <Box>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>Temas</Typography>
            <Typography variant="body2" color="text.secondary">
              Gestión de temas MIPG
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenCreate}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Nuevo Tema
          </Button>
        </Box>
      </motion.div>

      {/* Stats Cards */}
      {temasData && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2 }}>
                <Assignment sx={{ color: theme.palette.primary.main, fontSize: 28 }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{temasData.total}</Typography>
                  <Typography variant="caption" color="text.secondary">Total</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2 }}>
                <PendingActions sx={{ color: '#d97706', fontSize: 28 }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                    {temasData.data.filter((t) => t.estado === 'Pendiente').length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Pendientes</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2 }}>
                <Sync sx={{ color: '#0891b2', fontSize: 28 }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                    {temasData.data.filter((t) => t.estado === 'En proceso').length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">En Proceso</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 2 }}>
                <CheckCircle sx={{ color: '#16a34a', fontSize: 28 }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                    {temasData.data.filter((t) => t.estado === 'Finalizado').length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Finalizados</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Search + Filters */}
      <Paper sx={{ p: 2, mb: 3 }} variant="outlined">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="Buscar temas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flex: { xs: '1 1 100%', sm: '1 1 300px' } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button
            size="small"
            startIcon={<FilterList />}
            onClick={() => setShowFilters(!showFilters)}
            color={showFilters ? 'primary' : 'inherit'}
            variant={showFilters ? 'contained' : 'text'}
            sx={{ textTransform: 'none' }}
          >
            Filtros
          </Button>
          {hasActiveFilters && (
            <Button
              size="small"
              startIcon={<Clear />}
              onClick={clearFilters}
              color="inherit"
              sx={{ textTransform: 'none' }}
            >
              Limpiar
            </Button>
          )}
        </Box>

        {showFilters && (
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Dimensión</InputLabel>
                  <Select
                    value={filters.dimension}
                    label="Dimensión"
                    onChange={(e) => handleFilterChange('dimension', e.target.value)}
                  >
                    <MenuItem value="">Todas</MenuItem>
                    {uniqueValues.dimensiones.map((d) => (
                      <MenuItem key={d} value={d}>{d}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Política MIPG</InputLabel>
                  <Select
                    value={filters.politicaMIPG}
                    label="Política MIPG"
                    onChange={(e) => handleFilterChange('politicaMIPG', e.target.value)}
                  >
                    <MenuItem value="">Todas</MenuItem>
                    {uniqueValues.politicas.map((p) => (
                      <MenuItem key={p} value={p}>{p}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Proceso</InputLabel>
                  <Select
                    value={filters.proceso}
                    label="Proceso"
                    onChange={(e) => handleFilterChange('proceso', e.target.value)}
                  >
                    <MenuItem value="">Todos</MenuItem>
                    {uniqueValues.procesos.map((p) => (
                      <MenuItem key={p} value={p}>{p}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Estado</InputLabel>
                  <Select
                    value={filters.estado}
                    label="Estado"
                    onChange={(e) => handleFilterChange('estado', e.target.value)}
                  >
                    <MenuItem value="">Todos</MenuItem>
                    {ESTADOS.map((e) => (
                      <MenuItem key={e} value={e}>{e}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Periodicidad</InputLabel>
                  <Select
                    value={filters.periodicidad}
                    label="Periodicidad"
                    onChange={(e) => handleFilterChange('periodicidad', e.target.value)}
                  >
                    <MenuItem value="">Todas</MenuItem>
                    {PERIODICIDADES.map((p) => (
                      <MenuItem key={p} value={p}>{p}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        )}
      </Paper>

      {/* Table */}
      {isLoading ? (
        <PageLoader message="Cargando temas..." />
      ) : isError ? (
        <ErrorState
          message="Error al cargar los temas"
          onRetry={() => refetch()}
        />
      ) : !temasData?.data.length ? (
        <EmptyState
          title="No hay temas"
          message={hasActiveFilters ? 'Intenta ajustar los filtros de búsqueda' : 'Crea tu primer tema para empezar'}
        />
      ) : (
        <Paper sx={{ overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Item</TableCell>
                  <TableCell>Dimensión</TableCell>
                  <TableCell>Política MIPG</TableCell>
                  <TableCell>Proceso</TableCell>
                  <TableCell>Tema</TableCell>
                  <TableCell>Responsable</TableCell>
                  <TableCell>Periodicidad</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {temasData.data.map((tema) => (
                  <TableRow
                    key={tema._id}
                    hover
                  >
                    <TableCell>{tema.item}</TableCell>
                    <TableCell>
                      <Tooltip title={tema.dimension}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                          {tema.dimension}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={tema.politicaMIPG}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                          {tema.politicaMIPG.length > 25
                            ? tema.politicaMIPG.substring(0, 25) + '...'
                            : tema.politicaMIPG}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={tema.proceso}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                          {tema.proceso.length > 25
                            ? tema.proceso.substring(0, 25) + '...'
                            : tema.proceso}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={tema.tema}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                          {tema.tema.length > 30
                            ? tema.tema.substring(0, 30) + '...'
                            : tema.tema}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>{tema.nombre}</TableCell>
                    <TableCell>
                      <Chip
                        label={tema.periodicidad}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 500 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={tema.estado}
                        color={getEstadoColor(tema.estado)}
                        size="small"
                        sx={{ fontWeight: 500, minWidth: 80 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Ver detalles">
                          <IconButton size="small" onClick={() => handleOpenView(tema)}>
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => handleOpenEdit(tema)}>
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setOpenDelete(tema._id)}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={temasData.total}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Filas por página:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
          />
        </Paper>
      )}

      {/* Form Dialog */}
      {openForm && (
        <TemaFormDialog
          open={openForm}
          tema={selectedTema}
          onClose={() => setOpenForm(false)}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* View Dialog */}
      <TemaViewDialog
        open={openView}
        tema={selectedTema}
        onClose={() => setOpenView(false)}
        onEdit={() => {
          setOpenView(false);
          if (selectedTema) handleOpenEdit(selectedTema);
        }}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!openDelete}
        title="Eliminar Tema"
        message="¿Estás seguro de eliminar este tema? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={() => openDelete && deleteMutation.mutate(openDelete)}
        onCancel={() => setOpenDelete(null)}
      />
    </Box>
  );
};

// View Dialog Component
const TemaViewDialog: React.FC<{
  open: boolean;
  tema: Tema | null;
  onClose: () => void;
  onEdit: () => void;
}> = ({ open, tema, onClose, onEdit }) => {
  if (!tema) return null;

  const rows = [
    { label: 'Item', value: tema.item },
    { label: 'Dimensión', value: tema.dimension },
    { label: 'Política MIPG', value: tema.politicaMIPG },
    { label: 'Proceso', value: tema.proceso },
    { label: 'Tema', value: tema.tema },
    { label: 'Nombre Responsable', value: tema.nombre },
    { label: 'Correo', value: tema.correo },
    { label: 'Item Control Centro', value: tema.itemControlCentro },
    { label: 'Periodicidad', value: tema.periodicidad },
    {
      label: 'Trimestres',
      value: [tema.trimestre1 && 'T1', tema.trimestre2 && 'T2', tema.trimestre3 && 'T3', tema.trimestre4 && 'T4']
        .filter(Boolean)
        .join(', ') || 'Ninguno',
    },
    { label: 'Estado', value: tema.estado },
    { label: 'Creado', value: new Date(tema.createdAt).toLocaleDateString('es-CO', { dateStyle: 'long' }) },
    { label: 'Actualizado', value: new Date(tema.updatedAt).toLocaleDateString('es-CO', { dateStyle: 'long' }) },
  ];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Detalles del Tema</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {rows.map((row) => (
            <Box key={row.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, minWidth: 140 }}>
                {row.label}
              </Typography>
              <Typography variant="body2" sx={{ textAlign: 'right', maxWidth: '60%', wordBreak: 'break-word' }}>
                {row.label === 'Estado' ? (
                  <Chip label={row.value} color={getEstadoColor(row.value)} size="small" />
                ) : (
                  row.value
                )}
              </Typography>
            </Box>
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined" sx={{ textTransform: 'none' }}>
          Cerrar
        </Button>
        <Button onClick={onEdit} variant="contained" startIcon={<Edit />} sx={{ textTransform: 'none' }}>
          Editar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TemasPage;
