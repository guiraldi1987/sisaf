import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, LogOut, X, Plus, Settings, Edit3, Save, CheckCircle } from 'lucide-react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/react-app/components/AuthProvider';
import { WeeklySchedule, CreateAbsence, Absence, CreatePersonnel } from '@/shared/types';

// Component for half leave selection (day + period)
interface HalfLeaveSelectorProps {
  onSelect: (day: string, period: string) => void;
  disabled: boolean;
  daysOfWeek: string[];
  periods: string[];
}

function HalfLeaveSelector({ onSelect, disabled, daysOfWeek, periods }: HalfLeaveSelectorProps) {
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('');

  const handleSubmit = () => {
    if (selectedDay && selectedPeriod) {
      onSelect(selectedDay, selectedPeriod);
      setSelectedDay('');
      setSelectedPeriod('');
    }
  };

  return (
    <div className="space-y-2">
      <select
        value={selectedDay}
        onChange={(e) => setSelectedDay(e.target.value)}
        disabled={disabled}
        className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 bg-white"
      >
        <option value="">Selecionar dia</option>
        {daysOfWeek.map(day => (
          <option key={day} value={day}>{day}</option>
        ))}
      </select>
      
      <select
        value={selectedPeriod}
        onChange={(e) => setSelectedPeriod(e.target.value)}
        disabled={disabled}
        className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 bg-white"
      >
        <option value="">Selecionar período</option>
        {periods.map(period => (
          <option key={period} value={period}>{period}</option>
        ))}
      </select>
      
      <button
        onClick={handleSubmit}
        disabled={disabled || !selectedDay || !selectedPeriod}
        className="w-full px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1"
      >
        <Plus className="h-3 w-3" />
        <span>Adicionar</span>
      </button>
    </div>
  );
}

export default function MilitarProfile() {
  const { user, logout, updateUserInfo } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  // Form for editing user info
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<CreatePersonnel>();

  // Fetch active schedules
  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: async (): Promise<WeeklySchedule[]> => {
      const response = await fetch('/api/schedules');
      if (!response.ok) throw new Error('Failed to fetch schedules');
      return response.json();
    }
  });

  // Fetch user's absences for all schedules
  const { data: userAbsences = [], isLoading } = useQuery({
    queryKey: ['user-absences', user?.id],
    queryFn: async (): Promise<Absence[]> => {
      if (!user?.id) return [];
      const response = await fetch(`/api/personnel/${user.id}/absences`);
      if (!response.ok) throw new Error('Failed to fetch user absences');
      return response.json();
    },
    enabled: !!user?.id
  });

  // Create absence mutation
  const createAbsenceMutation = useMutation({
    mutationFn: async (data: CreateAbsence) => {
      const response = await fetch('/api/absences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create absence');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-absences', user?.id] });
      setShowSuccessMessage(true);
    }
  });

  // Delete absence mutation
  const deleteAbsenceMutation = useMutation({
    mutationFn: async (absenceId: number) => {
      const response = await fetch(`/api/absences/${absenceId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete absence');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-absences', user?.id] });
      setShowSuccessMessage(true);
    }
  });

  // Update user info mutation
  const updateUserMutation = useMutation({
    mutationFn: async (data: CreatePersonnel) => {
      if (!user) throw new Error('No user found');
      const response = await fetch(`/api/personnel/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update user info');
      return response.json();
    },
    onSuccess: (updatedUser) => {
      updateUserInfo(updatedUser);
      setIsEditing(false);
    }
  });

  const absenceTypes = [
    { 
      key: 'full_leave', 
      label: 'Folga Inteira', 
      color: 'bg-green-50 border-green-200 text-green-800',
      requiresDay: true,
      requiresPeriod: false,
      requiresDescription: false
    },
    { 
      key: 'half_leave_1', 
      label: '½ Folga (1)', 
      color: 'bg-blue-50 border-blue-200 text-blue-800',
      requiresDay: true,
      requiresPeriod: true,
      requiresDescription: false
    },
    { 
      key: 'half_leave_2', 
      label: '½ Folga (2)', 
      color: 'bg-blue-50 border-blue-200 text-blue-800',
      requiresDay: true,
      requiresPeriod: true,
      requiresDescription: false
    },
    { 
      key: 'physical_activity_tue', 
      label: 'Atividade Física Terça-feira', 
      color: 'bg-purple-50 border-purple-200 text-purple-800',
      requiresDay: false,
      requiresPeriod: true,
      requiresDescription: false,
      fixedDay: 'Terça-feira'
    },
    { 
      key: 'physical_activity_thu', 
      label: 'Atividade Física Quinta-feira', 
      color: 'bg-purple-50 border-purple-200 text-purple-800',
      requiresDay: false,
      requiresPeriod: true,
      requiresDescription: false,
      fixedDay: 'Quinta-feira'
    },
    { 
      key: 'external_mission', 
      label: 'Missões Externas / Afastamentos Diversos', 
      color: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      requiresDay: false,
      requiresPeriod: false,
      requiresDescription: true
    }
  ];

  const daysOfWeek = [
    'Segunda-feira',
    'Terça-feira', 
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira'
  ];

  const periods = ['Manhã', 'Tarde'];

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

  // Get the latest schedule instead of checking current week
  const getLatestSchedule = () => {
    if (schedules.length === 0) return null;
    // Schedules are already ordered by week_start_date DESC from the API
    return schedules[0];
  };

  const getAbsences = (scheduleId: number, absenceType: string) => {
    return userAbsences.filter(abs => 
      abs.weekly_schedule_id === scheduleId && 
      abs.absence_type === absenceType
    );
  };

  const handleAbsenceSelect = (scheduleId: number, absenceType: string, value: string) => {
    if (!value || !user) return;
    
    const absenceTypeInfo = absenceTypes.find(type => type.key === absenceType);
    if (!absenceTypeInfo) return;

    let dayOfWeek: string | undefined;
    let period: string | undefined;
    let description: string | undefined;

    if (absenceTypeInfo.requiresDay) {
      dayOfWeek = value;
    } else if (absenceTypeInfo.requiresPeriod) {
      period = value;
    } else if (absenceTypeInfo.requiresDescription) {
      description = value;
    } else {
      dayOfWeek = absenceTypeInfo.fixedDay;
    }

    createAbsenceMutation.mutate({
      personnel_id: user.id,
      weekly_schedule_id: scheduleId,
      absence_type: absenceType as any,
      day_of_week: dayOfWeek,
      period: period,
      description: description || absenceTypeInfo.label
    });
  };

  

  const handleRemoveAbsence = async (absenceId: number) => {
    await deleteAbsenceMutation.mutateAsync(absenceId);
  };

  const handleEditClick = () => {
    if (user) {
      setValue('name', user.name);
      setValue('rank', user.rank);
      setValue('re_number', user.re_number);
      setValue('is_supervisor', user.is_supervisor || false);
      setValue('can_manage', user.can_manage || false);
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    reset();
  };

  const handleSaveChanges = (data: CreatePersonnel) => {
    updateUserMutation.mutate(data);
  };

  const ranks = [
    'SD PM', 'CB PM', '3º SGT PM', '2º SGT PM', '1º SGT PM', 
    'ST PM', '2º TEN PM', '1º TEN PM', 'CAP PM', 'MAJ PM'
  ];

  // Auto-hide success message after 3 seconds
  useEffect(() => {
    if (showSuccessMessage) {
      const timer = setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessMessage]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <div className="w-12 h-12 rounded-lg overflow-hidden">
                <img 
                  src="https://mocha-cdn.com/0198c2b0-ba96-7b1f-9e1b-b75395570c3a/bomb.png" 
                  alt="Logo 19º GB" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Meus Afastamentos</h1>
                <p className="text-sm text-slate-600">{user.rank} {user.name}</p>
              </div>
            </Link>
            <div className="flex items-center space-x-3">
              <Link
                to="/admin"
                className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Settings className="h-4 w-4" />
                <span>Área Administrativa</span>
              </Link>
              <button
                onClick={logout}
                className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* User Info */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            {!isEditing ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h2 className="text-xl font-bold text-slate-900">{user.rank} {user.name}</h2>
                      {user.is_supervisor && (
                        <span className="px-2 py-1 bg-amber-100 text-amber-800 text-xs font-medium rounded-full">
                          Oficial Supervisor
                        </span>
                      )}
                      {user.can_manage && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          Gerenciador
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600">RE: {user.re_number}</p>
                    <p className="text-sm text-slate-500">19º Grupamento de Bombeiros</p>
                  </div>
                </div>
                <button
                  onClick={handleEditClick}
                  className="flex items-center space-x-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Editar Cadastro</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(handleSaveChanges)} className="space-y-4">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {user.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-slate-900 mb-2">Editar Dados Pessoais</h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

                  <div className="md:col-span-1">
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

                  <div className="md:col-span-2">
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
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex-1 px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={updateUserMutation.isPending}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {updateUserMutation.isPending ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>Salvar Alterações</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Latest Schedule and Absences */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-900">Afastamentos - Última Escala</h3>
            
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : !getLatestSchedule() ? (
              <div className="text-center py-8 text-slate-500">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                <p>Nenhuma escala criada</p>
              </div>
            ) : (
              [getLatestSchedule()!].map((schedule) => (
                <div key={schedule.id} className="bg-white rounded-xl shadow-sm border border-slate-200">
                  <div className="p-6 border-b border-slate-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-lg font-medium text-slate-900">
                          {schedule.title || `Escala ${formatDate(schedule.week_start_date)} - ${formatDate(schedule.week_end_date)}`}
                        </h4>
                        <p className="text-slate-600 flex items-center space-x-2 mt-1">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(schedule.week_start_date)} - {formatDate(schedule.week_end_date)}</span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full ml-2">
                            Última Escala
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {absenceTypes.map((absenceType) => {
                        const absences = getAbsences(schedule.id, absenceType.key);
                        const hasAbsences = absences.length > 0;
                        
                        return (
                          <div key={absenceType.key} className="relative">
                            <div className={`w-full p-4 border-2 rounded-lg transition-all duration-200 ${
                              hasAbsences 
                                ? `${absenceType.color} border-current shadow-md` 
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}>
                              <div className="mb-3">
                                <h5 className="font-medium text-sm mb-2">
                                  {absenceType.label}
                                </h5>
                                
                                {/* Combo box based on absence type */}
                                {absenceType.requiresDay && !absenceType.requiresPeriod && (
                                  <select
                                    onChange={(e) => handleAbsenceSelect(schedule.id, absenceType.key, e.target.value)}
                                    disabled={createAbsenceMutation.isPending}
                                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 bg-white"
                                    value=""
                                  >
                                    <option value="">Selecionar dia</option>
                                    {daysOfWeek.map(day => (
                                      <option key={day} value={day}>{day}</option>
                                    ))}
                                  </select>
                                )}
                                
                                {absenceType.requiresDay && absenceType.requiresPeriod && (
                                  <HalfLeaveSelector 
                                    onSelect={(day, period) => {
                                      createAbsenceMutation.mutate({
                                        personnel_id: user.id,
                                        weekly_schedule_id: schedule.id,
                                        absence_type: absenceType.key as any,
                                        day_of_week: day,
                                        period: period,
                                        description: absenceType.label
                                      });
                                    }}
                                    disabled={createAbsenceMutation.isPending}
                                    daysOfWeek={daysOfWeek}
                                    periods={periods}
                                  />
                                )}
                                
                                {!absenceType.requiresDay && absenceType.requiresPeriod && (
                                  <select
                                    onChange={(e) => handleAbsenceSelect(schedule.id, absenceType.key, e.target.value)}
                                    disabled={createAbsenceMutation.isPending}
                                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 bg-white"
                                    value=""
                                  >
                                    <option value="">Selecionar período</option>
                                    {periods.map(period => (
                                      <option key={period} value={period}>{period}</option>
                                    ))}
                                  </select>
                                )}
                                
                                {absenceType.requiresDescription && (
                                  <div className="flex space-x-1">
                                    <input
                                      type="text"
                                      placeholder="Digite a descrição..."
                                      className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                                          handleAbsenceSelect(schedule.id, absenceType.key, e.currentTarget.value.trim());
                                          e.currentTarget.value = '';
                                        }
                                      }}
                                    />
                                    <button
                                      onClick={(e) => {
                                        const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                        if (input?.value.trim()) {
                                          handleAbsenceSelect(schedule.id, absenceType.key, input.value.trim());
                                          input.value = '';
                                        }
                                      }}
                                      disabled={createAbsenceMutation.isPending}
                                      className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:opacity-50"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                              
                              {/* Display existing absences */}
                              <div className="space-y-2">
                                {absences.map((absence) => (
                                  <div key={absence.id} className="flex items-center justify-between bg-black/5 rounded px-2 py-1">
                                    <div className="text-xs">
                                      {absence.day_of_week && (
                                        <div className="font-medium">{absence.day_of_week}</div>
                                      )}
                                      {absence.period && (
                                        <div className="text-current opacity-80">{absence.period}</div>
                                      )}
                                      {absence.description && !absence.day_of_week && !absence.period && (
                                        <div className="max-w-[120px] truncate font-medium">{absence.description}</div>
                                      )}
                                    </div>
                                    <button
                                      onClick={() => handleRemoveAbsence(absence.id)}
                                      className="p-0.5 hover:bg-red-200 rounded text-red-600 transition-colors"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </div>
                                ))}
                                
                                {!hasAbsences && (
                                  <div className="text-xs text-slate-500 italic">
                                    {absenceType.requiresDay && !absenceType.requiresPeriod && "Selecione um dia no combo acima"}
                                    {absenceType.requiresDay && absenceType.requiresPeriod && "Selecione dia e período, depois clique em Adicionar"}
                                    {!absenceType.requiresDay && absenceType.requiresPeriod && "Selecione um período no combo acima"}
                                    {absenceType.requiresDescription && "Digite uma descrição e pressione Enter"}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Save Button */}
                    <div className="flex justify-center pt-6 border-t border-slate-200">
                      <button
                        onClick={() => {
                          // Force refetch to show updated data
                          queryClient.invalidateQueries({ queryKey: ['user-absences', user?.id] });
                          setShowSuccessMessage(true);
                        }}
                        disabled={createAbsenceMutation.isPending || deleteAbsenceMutation.isPending}
                        className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 shadow-lg"
                      >
                        {(createAbsenceMutation.isPending || deleteAbsenceMutation.isPending) ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Salvando...</span>
                          </>
                        ) : (
                          <>
                            <Save className="h-5 w-5" />
                            <span>SALVAR ALTERAÇÕES</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Link to Full Schedule View */}
          {getLatestSchedule() && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Acesso Completo à Escala</h3>
                  <p className="text-sm text-blue-800 mb-3">
                    Visualize e edite todos os afastamentos da escala atual, incluindo de outros militares
                  </p>
                </div>
                <Link
                  to={`/admin/schedule/${getLatestSchedule()!.id}`}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Ver Escala Completa</span>
                </Link>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-3">Instruções</h3>
            <ul className="text-sm text-blue-800 space-y-2">
              <li>• <strong>Folgas inteiras:</strong> selecione apenas o dia da semana no combo box</li>
              <li>• <strong>Meias folgas:</strong> selecione dia da semana e período (manhã ou tarde), depois clique em "Adicionar"</li>
              <li>• <strong>Atividade física:</strong> escolha manhã ou tarde no combo box</li>
              <li>• <strong>Missões externas:</strong> digite a descrição e pressione Enter ou clique no +</li>
              <li>• <strong>Remover:</strong> use o "X" vermelho para remover afastamentos já configurados</li>
              <li>• <strong>Período:</strong> sempre exibida a última escala criada para cadastro de afastamentos</li>
              <li>• <strong>Dias úteis:</strong> as escalas contemplam apenas de segunda a sexta-feira</li>
              <li>• <strong>Escala completa:</strong> use o botão "Ver Escala Completa" para editar afastamentos de todos os militares</li>
            </ul>
          </div>
        </div>
      </main>

      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right duration-300">
          <div className="bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">Alterações salvas com sucesso!</span>
            <button
              onClick={() => setShowSuccessMessage(false)}
              className="ml-2 text-green-100 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
