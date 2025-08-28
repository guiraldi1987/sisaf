import { useForm } from 'react-hook-form';
import { Plus, X, Edit3 } from 'lucide-react';
import { CreatePersonnel, Personnel } from '@/shared/types';

interface PersonnelFormProps {
  onSubmit: (data: CreatePersonnel) => void;
  onClose: () => void;
  isLoading?: boolean;
  editMode?: boolean;
  initialData?: Personnel;
}

export default function PersonnelForm({ onSubmit, onClose, isLoading, editMode = false, initialData }: PersonnelFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreatePersonnel>({
    defaultValues: initialData ? {
      name: initialData.name,
      rank: initialData.rank,
      re_number: initialData.re_number,
      is_supervisor: initialData.is_supervisor
    } : undefined
  });

  const ranks = [
    'SD PM', 'CB PM', '3º SGT PM', '2º SGT PM', '1º SGT PM', 
    'ST PM', '2º TEN PM', '1º TEN PM', 'CAP PM', 'MAJ PM'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {editMode ? 'Editar Militar' : 'Adicionar Militar'}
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
              Nome Completo
            </label>
            <input
              {...register('name', { required: 'Nome é obrigatório' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: SILVA"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Posto/Graduação
            </label>
            <select
              {...register('rank', { required: 'Posto/graduação é obrigatório' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Selecione...</option>
              {ranks.map(rank => (
                <option key={rank} value={rank}>{rank}</option>
              ))}
            </select>
            {errors.rank && (
              <p className="text-red-500 text-sm mt-1">{errors.rank.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              RE (Registro de Efetivo)
            </label>
            <input
              {...register('re_number', { required: 'RE é obrigatório' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: 133479-4"
            />
            {errors.re_number && (
              <p className="text-red-500 text-sm mt-1">{errors.re_number.message}</p>
            )}
          </div>

          <div className="space-y-3">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                {...register('is_supervisor')}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-slate-700">
                Oficial Supervisor (não inclui nas escalas de afastamento)
              </span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                {...register('can_manage')}
                className="rounded border-slate-300 text-green-600 focus:ring-green-500"
              />
              <span className="text-sm font-medium text-slate-700">
                Pode gerenciar efetivo e escalas (criar, editar, excluir)
              </span>
            </label>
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
                  <span>{editMode ? 'Salvar' : 'Adicionar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
