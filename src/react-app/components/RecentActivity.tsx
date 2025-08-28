import { Calendar, Users, Clock } from 'lucide-react';
import { WeeklySchedule, Personnel } from '@/shared/types';

interface RecentActivityProps {
  schedules: WeeklySchedule[];
  personnel: Personnel[];
}

export default function RecentActivity({ schedules, personnel }: RecentActivityProps) {
  // Simular atividades recentes baseadas nos dados existentes
  const activities = [
    ...schedules.slice(0, 3).map(schedule => ({
      id: `schedule-${schedule.id}`,
      type: 'schedule' as const,
      title: `Nova escala criada`,
      description: schedule.title || `Semana ${new Date(schedule.week_start_date).toLocaleDateString('pt-BR')} - ${new Date(schedule.week_end_date).toLocaleDateString('pt-BR')}`,
      time: new Date(schedule.created_at).toLocaleString('pt-BR'),
      icon: Calendar,
      color: 'text-blue-600 bg-blue-100'
    })),
    ...personnel.slice(0, 2).map(person => ({
      id: `personnel-${person.id}`,
      type: 'personnel' as const,
      title: `Militar adicionado`,
      description: `${person.rank} ${person.name} (RE: ${person.re_number})`,
      time: new Date(person.created_at).toLocaleString('pt-BR'),
      icon: Users,
      color: 'text-green-600 bg-green-100'
    }))
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 5);

  if (activities.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Atividade Recente</h3>
        <div className="text-center py-8 text-slate-500">
          <Clock className="h-12 w-12 mx-auto mb-4 text-slate-300" />
          <p>Nenhuma atividade recente</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Atividade Recente</h3>
      <div className="space-y-4">
        {activities.map((activity) => {
          const Icon = activity.icon;
          return (
            <div key={activity.id} className="flex items-start space-x-3">
              <div className={`p-2 rounded-lg ${activity.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900">{activity.title}</p>
                <p className="text-sm text-slate-600 truncate">{activity.description}</p>
                <p className="text-xs text-slate-500 mt-1">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
