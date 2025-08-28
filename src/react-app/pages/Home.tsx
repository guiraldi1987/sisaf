import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Calendar, Users, Eye, TrendingUp, Edit3, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/react-app/components/AuthProvider';
import Layout from '@/react-app/components/Layout';
import PersonnelForm from '@/react-app/components/PersonnelForm';
import ScheduleForm from '@/react-app/components/ScheduleForm';
import DeleteConfirmDialog from '@/react-app/components/DeleteConfirmDialog';
import DashboardStats from '@/react-app/components/DashboardStats';
import AbsencesChart from '@/react-app/components/AbsencesChart';
import RecentActivity from '@/react-app/components/RecentActivity';
import QuickActions from '@/react-app/components/QuickActions';
import { Personnel, WeeklySchedule, CreatePersonnel, CreateWeeklySchedule, Absence } from '@/shared/types';

export default function Home() {
  const [showPersonnelForm, setShowPersonnelForm] = useState(false);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<WeeklySchedule | null>(null);
  const [deletingSchedule, setDeletingSchedule] = useState<WeeklySchedule | null>(null);
  const [editingPersonnel, setEditingPersonnel] = useState<Personnel | null>(null);
  const [deletingPersonnel, setDeletingPersonnel] = useState<Personnel | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Check if current user can manage (create/edit/delete personnel and schedules)
  const canManage = user?.is_supervisor || user?.can_manage;

  // Fetch personnel
  const { data: personnel = [], isLoading: personnelLoading } = useQuery({
    queryKey: ['personnel'],
    queryFn: async (): Promise<Personnel[]> => {
      const response = await fetch('/api/personnel');
      if (!response.ok) throw new Error('Failed to fetch personnel');
      return response.json();
    }
  });

  // Fetch schedules
  const { data: schedules = [], isLoading: schedulesLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: async (): Promise<WeeklySchedule[]> => {
      const response = await fetch('/api/schedules');
      if (!response.ok) throw new Error('Failed to fetch schedules');
      return response.json();
    }
  });

  // Fetch all absences for dashboard
  const { data: allAbsences = [] } = useQuery({
    queryKey: ['absences-all'],
    queryFn: async (): Promise<Absence[]> => {
      try {
        // Get all absences by fetching each schedule's data
        const schedulePromises = schedules.map(schedule => 
          fetch(`/api/schedules/${schedule.id}`).then(res => res.json())
        );
        const schedulesWithData = await Promise.all(schedulePromises);
        
        const absences: Absence[] = [];
        schedulesWithData.forEach(schedule => {
          schedule.personnel?.forEach((person: any) => {
            if (person.absences) {
              absences.push(...person.absences);
            }
          });
        });
        
        return absences;
      } catch (error) {
        console.error('Failed to fetch absences:', error);
        return [];
      }
    },
    enabled: schedules.length > 0
  });

  // Create personnel mutation
  const createPersonnelMutation = useMutation({
    mutationFn: async (data: CreatePersonnel): Promise<Personnel> => {
      const response = await fetch('/api/personnel', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user?.id?.toString() || ''
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create personnel');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personnel'] });
      setShowPersonnelForm(false);
    }
  });

  // Update personnel mutation
  const updatePersonnelMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: CreatePersonnel }): Promise<Personnel> => {
      const response = await fetch(`/api/personnel/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user?.id?.toString() || ''
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update personnel');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personnel'] });
      setEditingPersonnel(null);
    }
  });

  // Delete personnel mutation
  const deletePersonnelMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/personnel/${id}`, {
        method: 'DELETE',
        headers: {
          'x-user-id': user?.id?.toString() || ''
        }
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete personnel');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personnel'] });
      setDeletingPersonnel(null);
    }
  });

  // Create schedule mutation
  const createScheduleMutation = useMutation({
    mutationFn: async (data: CreateWeeklySchedule): Promise<WeeklySchedule> => {
      const response = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user?.id?.toString() || ''
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create schedule');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setShowScheduleForm(false);
    }
  });

  // Update schedule mutation
  const updateScheduleMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: CreateWeeklySchedule }): Promise<WeeklySchedule> => {
      const response = await fetch(`/api/schedules/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': user?.id?.toString() || ''
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update schedule');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setEditingSchedule(null);
    }
  });

  // Delete schedule mutation
  const deleteScheduleMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/schedules/${id}`, {
        method: 'DELETE',
        headers: {
          'x-user-id': user?.id?.toString() || ''
        }
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete schedule');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setDeletingSchedule(null);
    }
  });

  const formatDate = (dateString: string) => {
    // Parse the date string properly to avoid timezone issues
    if (dateString.includes('-')) {
      // If it's in YYYY-MM-DD format, parse it as a local date
      const [year, month, day] = dateString.split('-').map(Number);
      const date = new Date(year, month - 1, day); // month is 0-indexed
      return date.toLocaleDateString('pt-BR');
    }
    // Otherwise, use the default parsing
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const generateComprehensiveReport = () => {
    const currentDate = new Date().toLocaleDateString('pt-BR');
    const currentTime = new Date().toLocaleTimeString('pt-BR');
    
    // Calculate statistics
    const totalPersonnel = personnel.length;
    const totalSchedules = schedules.length;
    const currentWeekSchedules = schedules.filter(s => isCurrentWeek(s.week_start_date, s.week_end_date)).length;
    const activeAbsences = allAbsences.length;
    
    // Personnel by rank
    const personnelByRank = personnel.reduce((acc, person) => {
      acc[person.rank] = (acc[person.rank] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    // Absences by type
    const absencesByType = allAbsences.reduce((acc, absence) => {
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

    const reportHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Relatório Geral - 19º Grupamento de Bombeiros</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; background: white; color: #333; }
        .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #dc2626; padding-bottom: 20px; }
        .header h1 { color: #dc2626; font-size: 28px; margin-bottom: 10px; }
        .header .unit { color: #1e40af; font-weight: bold; font-size: 20px; margin-bottom: 10px; }
        .header .date { color: #64748b; font-size: 14px; }
        
        .section { margin: 30px 0; }
        .section h2 { color: #1e40af; font-size: 20px; margin-bottom: 15px; border-bottom: 2px solid #e2e8f0; padding-bottom: 5px; }
        .section h3 { color: #374151; font-size: 16px; margin: 20px 0 10px 0; }
        
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
        .stat-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; text-align: center; }
        .stat-card .number { font-size: 36px; font-weight: bold; color: #1e40af; margin-bottom: 5px; }
        .stat-card .label { font-size: 14px; color: #64748b; }
        
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background-color: #dc2626; color: white; padding: 12px; text-align: left; font-weight: bold; }
        td { padding: 10px; border: 1px solid #e2e8f0; }
        tr:nth-child(even) { background-color: #f8fafc; }
        
        .rank-tag { display: inline-block; padding: 3px 8px; border-radius: 12px; font-size: 11px; font-weight: bold; margin-right: 8px; }
        .rank-sgt { background-color: #fee2e2; color: #dc2626; }
        .rank-cb { background-color: #f3e8ff; color: #7c3aed; }
        .rank-sd { background-color: #f1f5f9; color: #475569; }
        .rank-officer { background-color: #dbeafe; color: #2563eb; }
        
        .data-table { margin: 20px 0; }
        .chart-section { background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        
        .footer { margin-top: 50px; text-align: center; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #64748b; font-size: 12px; }
        
        @media print {
            body { padding: 10px; }
            .header h1 { font-size: 24px; }
            .stat-card .number { font-size: 28px; }
            .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>RELATÓRIO GERAL DO SISTEMA DE AFASTAMENTOS</h1>
        <div class="unit">19º GRUPAMENTO DE BOMBEIROS</div>
        <div class="date">Gerado em: ${currentDate} às ${currentTime}</div>
    </div>
    
    <div class="section">
        <h2>ESTATÍSTICAS GERAIS</h2>
        <div class="stats-grid">
            <div class="stat-card">
                <div class="number">${totalPersonnel}</div>
                <div class="label">Militares Ativos</div>
            </div>
            <div class="stat-card">
                <div class="number">${totalSchedules}</div>
                <div class="label">Escalas Criadas</div>
            </div>
            <div class="stat-card">
                <div class="number">${currentWeekSchedules}</div>
                <div class="label">Escalas Atuais</div>
            </div>
            <div class="stat-card">
                <div class="number">${activeAbsences}</div>
                <div class="label">Afastamentos Ativos</div>
            </div>
        </div>
    </div>
    
    <div class="section">
        <h2>EFETIVO POR POSTO/GRADUAÇÃO</h2>
        <div class="chart-section">
            <table>
                <thead>
                    <tr>
                        <th>Posto/Graduação</th>
                        <th>Quantidade</th>
                        <th>Percentual</th>
                    </tr>
                </thead>
                <tbody>
                    ${Object.entries(personnelByRank).map(([rank, count]) => `
                        <tr>
                            <td><strong>${rank}</strong></td>
                            <td>${count}</td>
                            <td>${((count / totalPersonnel) * 100).toFixed(1)}%</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>
    
    <div class="section">
        <h2>AFASTAMENTOS POR TIPO</h2>
        <div class="chart-section">
            <table>
                <thead>
                    <tr>
                        <th>Tipo de Afastamento</th>
                        <th>Quantidade</th>
                        <th>Percentual</th>
                    </tr>
                </thead>
                <tbody>
                    ${Object.entries(absencesByType).map(([type, count]) => `
                        <tr>
                            <td><strong>${type}</strong></td>
                            <td>${count}</td>
                            <td>${activeAbsences > 0 ? ((count / activeAbsences) * 100).toFixed(1) : 0}%</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>
    
    <div class="section">
        <h2>RELAÇÃO COMPLETA DO EFETIVO</h2>
        <div class="data-table">
            <table>
                <thead>
                    <tr>
                        <th>Posto/Graduação</th>
                        <th>Nome</th>
                        <th>RE</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${personnel.map(person => {
                      const getRankClass = (rank: string) => {
                        if (rank.includes('SGT')) return 'rank-sgt';
                        if (rank.includes('CB')) return 'rank-cb';
                        if (rank.includes('SD')) return 'rank-sd';
                        return 'rank-officer';
                      };
                      
                      return `
                        <tr>
                            <td><span class="rank-tag ${getRankClass(person.rank)}">${person.rank}</span></td>
                            <td><strong>${person.name}</strong></td>
                            <td>${person.re_number}</td>
                            <td>Ativo</td>
                        </tr>
                      `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    </div>
    
    <div class="section">
        <h2>ESCALAS SEMANAIS</h2>
        <div class="data-table">
            <table>
                <thead>
                    <tr>
                        <th>Período</th>
                        <th>Título</th>
                        <th>Data de Criação</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${schedules.map(schedule => `
                        <tr>
                            <td><strong>${formatDate(schedule.week_start_date)} - ${formatDate(schedule.week_end_date)}</strong></td>
                            <td>${schedule.title || 'Escala Semanal'}</td>
                            <td>${new Date(schedule.created_at).toLocaleDateString('pt-BR')}</td>
                            <td>${isCurrentWeek(schedule.week_start_date, schedule.week_end_date) ? '<span style="color: #059669; font-weight: bold;">Atual</span>' : 'Finalizada'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>
    
    <div class="footer">
        <p><strong>19º Grupamento de Bombeiros - Sistema de Afastamentos (SisAF)</strong></p>
        <p>Relatório gerado automaticamente pelo sistema em ${currentDate} às ${currentTime}</p>
    </div>
    
    <script>
        // Auto-print when opened
        window.onload = function() {
            setTimeout(() => {
                window.print();
            }, 1000);
        }
    </script>
</body>
</html>
    `;

    const blob = new Blob([reportHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-geral-19gb-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isCurrentWeek = (startDate: string, endDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    return now >= start && now <= end;
  };

  const getCurrentSchedule = () => {
    return schedules.find(s => isCurrentWeek(s.week_start_date, s.week_end_date));
  };

  const handleCurrentScheduleClick = () => {
    const currentSchedule = getCurrentSchedule();
    if (currentSchedule) {
      navigate(`/admin/schedule/${currentSchedule.id}`);
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboard Administrativo</h1>
            <p className="text-slate-600 mt-1">Visão geral do sistema de afastamentos</p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-slate-500">
            <TrendingUp className="h-4 w-4" />
            <span>Atualizado em tempo real</span>
          </div>
        </div>

        {/* Dashboard Stats */}
        <DashboardStats
          totalPersonnel={personnel.length}
          totalSchedules={schedules.length}
          currentWeekSchedules={schedules.filter(s => isCurrentWeek(s.week_start_date, s.week_end_date)).length}
          activeAbsences={allAbsences.length}
          onCurrentScheduleClick={handleCurrentScheduleClick}
        />

        {/* Charts */}
        <AbsencesChart absences={allAbsences} personnel={personnel} />

        {/* Quick Actions and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <QuickActions
            onAddPersonnel={() => setShowPersonnelForm(true)}
            onAddSchedule={() => setShowScheduleForm(true)}
            onGenerateReport={generateComprehensiveReport}
            canManage={canManage}
          />
          <RecentActivity schedules={schedules} personnel={personnel} />
        </div>

        {/* Personnel Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Efetivo</h2>
              {canManage && (
                <button
                  onClick={() => setShowPersonnelForm(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Adicionar Militar</span>
                </button>
              )}
            </div>
          </div>
          
          <div className="p-6">
            {personnelLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : personnel.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                <p>Nenhum militar cadastrado</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {personnel.map((person) => (
                  <div key={person.id} className="p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                          person.is_supervisor 
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500' 
                            : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                        }`}>
                          {person.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <p className="font-medium text-slate-900">{person.rank} {person.name}</p>
                            {person.is_supervisor && (
                              <span className="px-2 py-1 bg-amber-100 text-amber-800 text-xs font-medium rounded-full">
                                Supervisor
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-500">RE: {person.re_number}</p>
                        </div>
                      </div>
                      {canManage && (
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => setEditingPersonnel(person)}
                            className="p-2 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                            title="Editar militar"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeletingPersonnel(person)}
                            className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                            title="Excluir militar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Schedules Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Escalas Semanais</h2>
              {canManage && (
                <button
                  onClick={() => setShowScheduleForm(true)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Nova Escala</span>
                </button>
              )}
            </div>
          </div>
          
          <div className="p-6">
            {schedulesLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : schedules.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                <p>Nenhuma escala criada</p>
              </div>
            ) : (
              <div className="space-y-4">
                {schedules.map((schedule) => (
                  <div key={schedule.id} className="p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium text-slate-900">
                            {schedule.title || `Semana ${formatDate(schedule.week_start_date)} - ${formatDate(schedule.week_end_date)}`}
                          </h3>
                          {isCurrentWeek(schedule.week_start_date, schedule.week_end_date) && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                              Atual
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                          {formatDate(schedule.week_start_date)} - {formatDate(schedule.week_end_date)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/admin/schedule/${schedule.id}`}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors flex items-center space-x-2"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Ver</span>
                        </Link>
                        {canManage && (
                          <>
                            <button
                              onClick={() => setEditingSchedule(schedule)}
                              className="px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors flex items-center space-x-2"
                            >
                              <Edit3 className="h-4 w-4" />
                              <span>Editar</span>
                            </button>
                            <button
                              onClick={() => setDeletingSchedule(schedule)}
                              className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors flex items-center space-x-2"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>Excluir</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Forms */}
      {(showPersonnelForm || editingPersonnel) && (
        <PersonnelForm
          onSubmit={editingPersonnel 
            ? (data) => updatePersonnelMutation.mutate({ id: editingPersonnel.id, data })
            : createPersonnelMutation.mutate
          }
          onClose={() => {
            setShowPersonnelForm(false);
            setEditingPersonnel(null);
          }}
          isLoading={editingPersonnel ? updatePersonnelMutation.isPending : createPersonnelMutation.isPending}
          editMode={!!editingPersonnel}
          initialData={editingPersonnel || undefined}
        />
      )}

      {(showScheduleForm || editingSchedule) && (
        <ScheduleForm
          onSubmit={editingSchedule 
            ? (data) => updateScheduleMutation.mutate({ id: editingSchedule.id, data })
            : createScheduleMutation.mutate
          }
          onClose={() => {
            setShowScheduleForm(false);
            setEditingSchedule(null);
          }}
          isLoading={editingSchedule ? updateScheduleMutation.isPending : createScheduleMutation.isPending}
          editMode={!!editingSchedule}
          initialData={editingSchedule || undefined}
        />
      )}

      {deletingSchedule && (
        <DeleteConfirmDialog
          title="Excluir Escala"
          message={`Tem certeza que deseja excluir a escala "${deletingSchedule.title || `Semana ${formatDate(deletingSchedule.week_start_date)} - ${formatDate(deletingSchedule.week_end_date)}`}"? Esta ação não pode ser desfeita e todos os afastamentos relacionados serão removidos.`}
          onConfirm={() => deleteScheduleMutation.mutate(deletingSchedule.id)}
          onCancel={() => setDeletingSchedule(null)}
          isLoading={deleteScheduleMutation.isPending}
        />
      )}

      {deletingPersonnel && (
        <DeleteConfirmDialog
          title="Excluir Militar"
          message={`Tem certeza que deseja excluir o militar "${deletingPersonnel.rank} ${deletingPersonnel.name}" (RE: ${deletingPersonnel.re_number})? Esta ação não pode ser desfeita e todos os afastamentos relacionados serão removidos.`}
          onConfirm={() => deletePersonnelMutation.mutate(deletingPersonnel.id)}
          onCancel={() => setDeletingPersonnel(null)}
          isLoading={deletePersonnelMutation.isPending}
        />
      )}
    </Layout>
  );
}
