import { Users, Calendar, FileText, Settings } from 'lucide-react';

interface QuickActionsProps {
  onAddPersonnel: () => void;
  onAddSchedule: () => void;
  onGenerateReport: () => void;
  canManage?: boolean;
}

export default function QuickActions({ onAddPersonnel, onAddSchedule, onGenerateReport, canManage = true }: QuickActionsProps) {
  const actions = [
    ...(canManage ? [{
      title: 'Adicionar Militar',
      description: 'Cadastrar novo militar no efetivo',
      icon: Users,
      onClick: onAddPersonnel,
      color: 'bg-blue-500 hover:bg-blue-600',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600'
    },
    {
      title: 'Nova Escala',
      description: 'Criar nova escala semanal',
      icon: Calendar,
      onClick: onAddSchedule,
      color: 'bg-green-500 hover:bg-green-600',
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600'
    }] : []),
    {
      title: 'Gerar Relatório',
      description: 'Exportar dados para relatório',
      icon: FileText,
      onClick: onGenerateReport,
      color: 'bg-orange-500 hover:bg-orange-600',
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600'
    },
    {
      title: 'Configurações',
      description: 'Gerenciar configurações do sistema',
      icon: Settings,
      onClick: () => {
        // Placeholder para futuras funcionalidades
        alert('Funcionalidade em desenvolvimento');
      },
      color: 'bg-purple-500 hover:bg-purple-600',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Ações Rápidas</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              onClick={action.onClick}
              className="p-4 border border-slate-200 rounded-lg hover:shadow-md transition-all duration-200 text-left group"
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg ${action.iconBg} group-hover:scale-110 transition-transform`}>
                  <Icon className={`h-5 w-5 ${action.iconColor}`} />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-slate-900 group-hover:text-blue-600 transition-colors">
                    {action.title}
                  </h4>
                  <p className="text-sm text-slate-600 mt-1">{action.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
