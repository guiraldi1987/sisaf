import { Users, Calendar, TrendingUp, AlertTriangle } from 'lucide-react';

interface DashboardStatsProps {
  totalPersonnel: number;
  totalSchedules: number;
  currentWeekSchedules: number;
  activeAbsences: number;
  onCurrentScheduleClick?: () => void;
}

export default function DashboardStats({ 
  totalPersonnel, 
  totalSchedules, 
  currentWeekSchedules,
  activeAbsences,
  onCurrentScheduleClick
}: DashboardStatsProps) {
  const stats = [
    {
      title: 'Militares Ativos',
      value: totalPersonnel,
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      change: '+2',
      changeType: 'positive'
    },
    {
      title: 'Escalas Criadas',
      value: totalSchedules,
      icon: Calendar,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      change: '+1',
      changeType: 'positive'
    },
    {
      title: 'Escala Atual',
      value: currentWeekSchedules,
      icon: TrendingUp,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      change: 'Ativa',
      changeType: 'neutral',
      clickable: true
    },
    {
      title: 'Afastamentos Ativos',
      value: activeAbsences,
      icon: AlertTriangle,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      change: activeAbsences > 0 ? `${Math.round((activeAbsences / totalPersonnel) * 100)}%` : '-',
      changeType: 'neutral'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        const isClickable = stat.clickable && onCurrentScheduleClick && currentWeekSchedules > 0;
        
        const content = (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">{stat.title}</p>
              <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              <div className="flex items-center mt-2">
                <span className={`text-sm font-medium ${stat.textColor}`}>
                  {stat.change}
                </span>
                {stat.changeType === 'positive' && (
                  <span className="text-xs text-slate-500 ml-1">este mês</span>
                )}
              </div>
            </div>
            <div className={`${stat.color} p-3 rounded-lg`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        );

        if (isClickable) {
          return (
            <button
              key={index}
              onClick={onCurrentScheduleClick}
              className={`${stat.bgColor} rounded-xl p-6 border border-opacity-20 w-full text-left hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer`}
            >
              {content}
            </button>
          );
        }

        return (
          <div key={index} className={`${stat.bgColor} rounded-xl p-6 border border-opacity-20`}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
