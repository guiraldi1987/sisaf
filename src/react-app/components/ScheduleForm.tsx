import { useForm } from 'react-hook-form';
import { Plus, X, Edit3 } from 'lucide-react';
import { CreateWeeklySchedule, WeeklySchedule } from '@/shared/types';

interface ScheduleFormProps {
  onSubmit: (data: CreateWeeklySchedule) => void;
  onClose: () => void;
  isLoading?: boolean;
  editMode?: boolean;
  initialData?: WeeklySchedule;
}

export default function ScheduleForm({ onSubmit, onClose, isLoading, editMode = false, initialData }: ScheduleFormProps) {
  // Convert date format from database to HTML date input format (YYYY-MM-DD)
  const formatDateForInput = (dateString: string) => {
    if (!dateString) return '';
    // If already in YYYY-MM-DD format, return as is
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) return dateString;
    
    // Handle various date formats
    try {
      // Try to parse DD/MM/YYYY format first
      if (dateString.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        const [day, month, year] = dateString.split('/');
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }
      
      // Otherwise, use Date parsing
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return '';
      }
      
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  const { register, handleSubmit, formState: { errors } } = useForm<CreateWeeklySchedule>({
    defaultValues: initialData ? {
      week_start_date: formatDateForInput(initialData.week_start_date),
      week_end_date: formatDateForInput(initialData.week_end_date),
      title: initialData.title || ''
    } : undefined
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {editMode ? 'Editar Escala Semanal' : 'Nova Escala Semanal'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Data de Início
            </label>
            <input
              type="date"
              {...register('week_start_date', { required: 'Data de início é obrigatória' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.week_start_date && (
              <p className="text-red-500 text-sm mt-1">{errors.week_start_date.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Data de Fim
            </label>
            <input
              type="date"
              {...register('week_end_date', { required: 'Data de fim é obrigatória' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.week_end_date && (
              <p className="text-red-500 text-sm mt-1">{errors.week_end_date.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Título da Escala (Opcional)
            </label>
            <input
              {...register('title')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Semana 18 a 22 de Agosto (Segunda a Sexta)"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {editMode ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  <span>{editMode ? 'Salvar Alterações' : 'Criar Escala'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
