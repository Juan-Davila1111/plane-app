import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Assignment,
  PendingActions,
  Sync,
  CheckCircle,
  Group,
  AccountTree,
  Policy,
  Dashboard as DashboardIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { temaAPI } from '../services/apiServices';
import PageLoader from '../components/PageLoader';

const COLORS = ['#2563eb', '#7c3aed', '#d97706', '#16a34a', '#dc2626', '#0891b2'];

const StatCard: React.FC<{
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  delay: number;
}> = ({ title, value, icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
  >
    <Card
      sx={{
        '&:hover': { transform: 'translateY(-2px)', transition: '0.2s' },
      }}
    >
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 3 }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: `${color}15`,
            color: color,
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  </motion.div>
);

const ChartCard: React.FC<{
  title: string;
  children: React.ReactNode;
  delay: number;
}> = ({ title, children, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
  >
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {children}
      </CardContent>
    </Card>
  </motion.div>
);

const DashboardPage: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: temaAPI.getStats,
  });

  if (isLoading) return <PageLoader message="Cargando dashboard..." />;

  const dimensionData = stats?.porDimension.map((item) => ({
    name: item._id,
    count: item.count,
  })) || [];

  const estadoData = stats?.porEstado.map((item) => ({
    name: item._id,
    value: item.count,
  })) || [];

  const politicaData = stats?.porPolitica.map((item) => ({
    name: item._id.length > 20 ? item._id.substring(0, 20) + '...' : item._id,
    fullName: item._id,
    count: item.count,
  })) || [];

  const periodicidadData = stats?.porPeriodicidad.map((item) => ({
    name: item._id,
    count: item.count,
  })) || [];

  const procesoData = stats?.porProceso.map((item) => ({
    name: item._id.length > 20 ? item._id.substring(0, 20) + '...' : item._id,
    fullName: item._id,
    count: item.count,
  })) || [];

  return (
    <Box>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Resumen general del sistema de gestión MIPG
        </Typography>
      </motion.div>

      {/* Tarjetas de estadísticas */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Temas"
            value={stats?.total || 0}
            icon={<Assignment sx={{ fontSize: 28 }} />}
            color={theme.palette.primary.main}
            delay={0.05}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Pendientes"
            value={stats?.pendientes || 0}
            icon={<PendingActions sx={{ fontSize: 28 }} />}
            color="#d97706"
            delay={0.1}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="En Proceso"
            value={stats?.enProceso || 0}
            icon={<Sync sx={{ fontSize: 28 }} />}
            color="#0891b2"
            delay={0.15}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Finalizados"
            value={stats?.finalizados || 0}
            icon={<CheckCircle sx={{ fontSize: 28 }} />}
            color="#16a34a"
            delay={0.2}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Dimensiones"
            value={dimensionData.length}
            icon={<DashboardIcon sx={{ fontSize: 28 }} />}
            color="#7c3aed"
            delay={0.25}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Políticas MIPG"
            value={politicaData.length}
            icon={<Policy sx={{ fontSize: 28 }} />}
            color="#dc2626"
            delay={0.3}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Procesos"
            value={procesoData.length}
            icon={<AccountTree sx={{ fontSize: 28 }} />}
            color="#0891b2"
            delay={0.35}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Responsables"
            value={stats?.total || 0}
            icon={<Group sx={{ fontSize: 28 }} />}
            color="#16a34a"
            delay={0.4}
          />
        </Grid>
      </Grid>

      {/* Gráficos */}
      <Grid container spacing={3}>
        {/* Temas por Dimensión */}
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Temas por Dimensión" delay={0.45}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dimensionData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    background: isDark ? '#1e293b' : '#fff',
                  }}
                />
                <Bar dataKey="count" fill={theme.palette.primary.main} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        {/* Estado de Temas */}
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Estado de Temas" delay={0.5}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={estadoData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  outerRadius={100}
                  dataKey="value"
                >
                  {estadoData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    background: isDark ? '#1e293b' : '#fff',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        {/* Temas por Política */}
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Temas por Política MIPG" delay={0.55}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={politicaData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#e2e8f0'} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    background: isDark ? '#1e293b' : '#fff',
                  }}
                  formatter={(value: string | number | readonly (string | number)[] | undefined, _name: string | number | undefined, item: { payload?: { fullName?: string } }) => [
                    value,
                    item.payload?.fullName ?? _name,
                  ]}
                />
                <Bar dataKey="count" fill={theme.palette.secondary.main} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        {/* Periodicidad */}
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Temas por Periodicidad" delay={0.6}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={periodicidadData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  outerRadius={100}
                  dataKey="count"
                >
                  {periodicidadData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    background: isDark ? '#1e293b' : '#fff',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>

        {/* Temas por Proceso */}
        <Grid size={{ xs: 12 }}>
          <ChartCard title="Temas por Proceso" delay={0.65}>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={procesoData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    background: isDark ? '#1e293b' : '#fff',
                  }}
                  formatter={(value: string | number | readonly (string | number)[] | undefined, _name: string | number | undefined, item: { payload?: { fullName?: string } }) => [
                    value,
                    item.payload?.fullName ?? _name,
                  ]}
                />
                <Bar dataKey="count" fill="#d97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
