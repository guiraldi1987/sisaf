import { useState } from 'react';
import { Edit3, X, Plus } from 'lucide-react';
import { Absence, CreateAbsence } from '@/shared/types';

interface AbsenceCellProps {
  absences: Absence[];
  personnelId: number;
  scheduleId: number;
  columnType: 'full_leave' | 'half_leave_1' | 'half_leave_2' | 'physical_activity_tue' | 'physical_activity_thu' | 'external_mission';
  onAddAbsence: (absence: CreateAbsence) => void;
  onDeleteAbsence: (absenceId: number) => void;
}

export default function AbsenceCell({ 
  absences, 
  personnelId, 
  scheduleId, 
  columnType, 
  onAddAbsence, 
  onDeleteAbsence 
}: AbsenceCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState('');

  const cellAbsences = absences.filter(a => a.absence_type === columnType);
  const hasContent = cellAbsences.length > 0;

  const handleAdd = () => {
    if (value.trim()) {
      onAddAbsence({
        personnel_id: personnelId,
        weekly_schedule_id: scheduleId,
        absence_type: columnType,
        day_of_week: getDefaultDayOfWeek(columnType) || undefined,
        period: getDefaultPeriod(columnType) || undefined,
        description: value.trim()
      });
      setValue('');
      setIsEditing(false);
    }
  };

  const handleDelete = (absenceId: number) => {
    onDeleteAbsence(absenceId);
  };

  const getDefaultDayOfWeek = (type: string) => {
    switch (type) {
      case 'full_leave': return null;
      case 'half_leave_1': return null;
      case 'half_leave_2': return null;
      case 'physical_activity_tue': return 'Terça-feira';
      case 'physical_activity_thu': return 'Quinta-feira';
      default: return null;
    }
  };

  const getDefaultPeriod = (type: string) => {
    switch (type) {
      case 'physical_activity_tue':
      case 'physical_activity_thu': 
        return 'Manhã';
      case 'half_leave_1':
      case 'half_leave_2':
        return null; // Let user select period
      default: return null;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'full_leave': return 'bg-green-50';
      case 'half_leave_1': 
      case 'half_leave_2': return 'bg-blue-50';
      case 'physical_activity_tue':
      case 'physical_activity_thu': return 'bg-gray-50';
      case 'external_mission': return 'bg-yellow-50';
      default: return 'bg-white';
    }
  };

  if (isEditing) {
    return (
      <td className={`p-2 border border-slate-300 ${getBgColor(columnType)}`}>
        <div className="space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Digite a informação..."
            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') setIsEditing(false);
            }}
          />
          <div className="flex space-x-1">
            <button
              onClick={handleAdd}
              className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
            >
              OK
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="px-2 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      </td>
    );
  }

  return (
    <td className={`p-2 border border-slate-300 ${getBgColor(columnType)} relative group`}>
      <div className="min-h-[2rem] flex flex-col space-y-1">
        {cellAbsences.map((absence) => (
          <div key={absence.id} className="flex items-start justify-between group/item">
            <div className="text-xs text-slate-700 flex-1">
              {absence.day_of_week && absence.period ? (
                <div>
                  <div className="font-medium">{absence.day_of_week}</div>
                  <div className="text-slate-600">{absence.period}</div>
                </div>
              ) : absence.day_of_week ? (
                <div className="font-medium">{absence.day_of_week}</div>
              ) : absence.period ? (
                <div className="font-medium">{absence.period}</div>
              ) : (
                <div className="font-medium">{absence.description || 'Configurado'}</div>
              )}
            </div>
            <button
              onClick={() => handleDelete(absence.id)}
              className="ml-1 p-0.5 text-red-500 hover:bg-red-100 rounded opacity-0 group-hover/item:opacity-100 transition-opacity"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        
        {!hasContent && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-slate-400 hover:text-blue-600 transition-colors opacity-0 group-hover:opacity-100 flex items-center justify-center"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
        
        {hasContent && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-slate-400 hover:text-blue-600 transition-colors opacity-0 group-hover:opacity-100 flex items-center justify-center mt-1"
          >
            <Edit3 className="h-3 w-3" />
          </button>
        )}
      </div>
    </td>
  );
}
