import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Absence, Personnel } from '@/shared/types';

interface AbsencesChartProps {
  absences: Absence[];
  personnel: Personnel[];
}

export default function AbsencesChart({ absences, personnel }: AbsencesChartProps) {
  // Dados para gráfico de barras - afastamentos por tipo
  const absencesByType = absences.reduce((acc, absence) => {
    const typeNames = {
      'full_leave': 'Folga Inteira',
      'half_leave_1': 'Meia Folga (1)',
      'half_leave_2': 'Meia Folga (2)',
      'physical_activity_tue': 'Atividade Física (Ter)',
      'physical_activity_thu': 'Atividade Física (Qui)',
      'external_mission': 'Missões Externas'
    };
    
    const typeName = typeNames[absence.absence_type as keyof typeof typeNames] || absence.absence_type;
    acc[typeName] = (acc[typeName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.entries(absencesByType).map(([type, count]) => ({
    type,
    count
  }));

  // Dados para gráfico de pizza - distribuição por posto/graduação
  const personnelByRank = personnel.reduce((acc, person) => {
    acc[person.rank] = (acc[person.rank] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(personnelByRank).map(([rank, count]) => ({
    rank,
    count
  }));

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Gráfico de Barras - Afastamentos por Tipo */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Afastamentos por Tipo</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="type" 
                tick={{ fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfico de Pizza - Distribuição por Posto/Graduação */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Distribuição por Posto/Graduação</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ rank, count, percent }) => `${rank}: ${count} (${((percent || 0) * 100).toFixed(0)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
