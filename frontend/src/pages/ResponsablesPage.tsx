import React, { useState } from 'react';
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
  Tooltip,
  Button,
  InputAdornment,
  useTheme,
} from '@mui/material';
import {
  Search,
  Edit,
  Delete,
  Add,
  Person,
  Badge,
  Work,
  Category,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { responsableAPI } from '../services/apiServices';
import { useDebounce } from '../hooks/useDebounce';
import ConfirmDialog from '../components/ConfirmDialog';
import PageLoader from '../components/PageLoader';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import ResponsableFormDialog from '../components/ResponsableFormDialog';
import type { Responsable } from '../types';
import { toast } from 'react-hot-toast';

const ResponsablesPage: React.FC = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);

  const [openForm, setOpenForm] = useState(false);
  const [selectedResponsable, setSelectedResponsable] = useState<Responsable | null>(null);
  const [openDelete, setOpenDelete] = useState<string | null>(null);

  const { data: responsablesPage, isLoading, isError, refetch } = useQuery({
    queryKey: ['responsables', page, rowsPerPage, debouncedSearch],
    queryFn: () => responsableAPI.getAll({ page: page + 1, limit: rowsPerPage, q: debouncedSearch || undefined }),
  });

  const responsables = responsablesPage?.data || [];
  const totalCount = responsablesPage?.total || 0;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => responsableAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['responsables'] });
      toast.success('Responsable eliminado correctamente');
      setOpenDelete(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Error al eliminar el responsable');
    },
  });

  const handleOpenCreate = () => {
    setSelectedResponsable(null);
    setOpenForm(true);
  };

  const handleOpenEdit = (r: Responsable) => {
    setSelectedResponsable(r);
    setOpenForm(true);
  };

  const handleFormSuccess = () => {
    setOpenForm(false);
    setSelectedResponsable(null);
    queryClient.invalidateQueries({ queryKey: ['responsables'] });
  };

  const statsCards = [
    { label: 'Total', value: totalCount, icon: <Person />, color: theme.palette.primary.main },
  ];

  return (
    <Box>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>Responsables</Typography>
            <Typography variant="body2" color="text.secondary">
              Gestión de responsables MIPG
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenCreate}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Nuevo Responsable
          </Button>
        </Box>
      </motion.div>

      {/* Stats */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        {statsCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, minWidth: 150 }} variant="outlined">
              <Box sx={{ width: 40, height: 40, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: `${card.color}15`, color: card.color }}>
                {card.icon}
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{card.value}</Typography>
                <Typography variant="caption" color="text.secondary">{card.label}</Typography>
              </Box>
            </Paper>
          </motion.div>
        ))}
      </Box>

      {/* Search */}
      <Paper sx={{ p: 2, mb: 3 }} variant="outlined">
        <TextField
          size="small"
          placeholder="Buscar por nombre, cédula, cargo o categoría..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
          sx={{ width: { xs: '100%', sm: 400 } }}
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
      </Paper>

      {/* Table */}
      {isLoading ? (
        <PageLoader message="Cargando responsables..." />
      ) : isError ? (
        <ErrorState message="Error al cargar los responsables" onRetry={() => refetch()} />
      ) : !responsables.length ? (
        <EmptyState
          title={debouncedSearch ? 'Sin resultados' : 'No hay responsables'}
          message={debouncedSearch ? 'Intenta con otros términos de búsqueda' : 'Crea tu primer responsable para empezar'}
        />
      ) : (
        <Paper sx={{ overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Cédula</TableCell>
                  <TableCell>Cargo</TableCell>
                  <TableCell>Categoría</TableCell>
                  <TableCell>Creado</TableCell>
                  <TableCell>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {responsables.map((r) => (
                  <TableRow key={r._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Badge color="primary" sx={{ fontSize: 20 }} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{r.nombre}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{r.cedula}</Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Work sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2">{r.cargo}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Category sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2">{r.categoria}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(r.createdAt).toLocaleDateString('es-CO')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => handleOpenEdit(r)}>
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton size="small" color="error" onClick={() => setOpenDelete(r._id)}>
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
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
            labelRowsPerPage="Filas por página:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
          />
        </Paper>
      )}

      {/* Form Dialog */}
      {openForm && (
        <ResponsableFormDialog
          open={openForm}
          responsable={selectedResponsable}
          onClose={() => setOpenForm(false)}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!openDelete}
        title="Eliminar Responsable"
        message="¿Estás seguro de eliminar este responsable? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={() => openDelete && deleteMutation.mutate(openDelete)}
        onCancel={() => setOpenDelete(null)}
      />
    </Box>
  );
};

export default ResponsablesPage;
