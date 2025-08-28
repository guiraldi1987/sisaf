import { useParams, Link } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Download } from 'lucide-react';
import Layout from '@/react-app/components/Layout';
import AbsenceCell from '@/react-app/components/AbsenceCell';
import { WeeklyScheduleWithData, CreateAbsence } from '@/shared/types';

export default function ScheduleDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: schedule, isLoading, error } = useQuery({
    queryKey: ['schedule', id],
    queryFn: async (): Promise<WeeklyScheduleWithData> => {
      const response = await fetch(`/api/schedules/${id}`);
      if (!response.ok) throw new Error('Failed to fetch schedule');
      return response.json();
    }
  });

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
      queryClient.invalidateQueries({ queryKey: ['schedule', id] });
    }
  });

  const deleteAbsenceMutation = useMutation({
    mutationFn: async (absenceId: number) => {
      const response = await fetch(`/api/absences/${absenceId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete absence');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule', id] });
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

  const getRankColor = (rank: string) => {
    if (rank.includes('SGT')) return 'bg-red-100 text-red-800';
    if (rank.includes('CB')) return 'bg-purple-100 text-purple-800';
    if (rank.includes('SD')) return 'bg-gray-100 text-gray-800';
    return 'bg-blue-100 text-blue-800';
  };

  const generateReport = () => {
    if (!schedule) return;
    
    const reportHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Escala de Afastamentos - ${schedule.title || 'Escala Semanal'}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; background: white; }
        .header { text-align: center; margin-bottom: 30px; }
        .header h1 { color: #1e40af; font-size: 24px; margin-bottom: 10px; }
        .header .period { color: #64748b; font-size: 16px; margin-bottom: 10px; }
        .header .unit { color: #ef4444; font-weight: bold; font-size: 18px; }
        
        table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 12px; }
        th { background-color: #dc2626; color: white; padding: 8px; text-align: center; font-weight: bold; border: 1px solid #000; }
        td { padding: 6px; border: 1px solid #000; text-align: center; vertical-align: top; }
        .re-column { white-space: nowrap; }
        .personnel-cell { text-align: left; }
        .rank { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; margin-right: 8px; }
        .rank-sgt { background-color: #fee2e2; color: #dc2626; }
        .rank-cb { background-color: #f3e8ff; color: #7c3aed; }
        .rank-sd { background-color: #f1f5f9; color: #475569; }
        .rank-officer { background-color: #dbeafe; color: #2563eb; }
        
        .absence-item { display: block; font-size: 11px; margin-bottom: 2px; }
        .full-leave { background-color: #f0fdf4; }
        .half-leave { background-color: #eff6ff; }
        .physical-activity { background-color: #f9fafb; }
        .external-mission { background-color: #fffbeb; }
        
        .footer { margin-top: 30px; text-align: center; }
        .footer-warning { background-color: #fbbf24; padding: 10px; font-weight: bold; }
        
        @media print {
            body { padding: 10px; }
            .header h1 { font-size: 20px; }
            table { font-size: 10px; }
            th, td { padding: 4px; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>AFASTAMENTOS E MISSÕES DAS PRAÇAS DO 19º GB</h1>
        <div class="period">${formatDate(schedule!.week_start_date)} - ${formatDate(schedule!.week_end_date)}</div>
        <div class="unit">19º GRUPAMENTO DE BOMBEIROS</div>
    </div>
    
    <table>
        <thead>
            <tr>
                <th style="width: 20%;">PRAÇA</th>
                <th style="width: 8%; white-space: nowrap;">RE</th>
                <th style="width: 12%;">FOLGA INTEIRA</th>
                <th style="width: 12%;">½ FOLGA (1)</th>
                <th style="width: 12%;">½ FOLGA (2)</th>
                <th style="width: 12%;">ATIVIDADE FÍSICA<br>TERÇA-FEIRA</th>
                <th style="width: 12%;">ATIVIDADE FÍSICA<br>QUINTA-FEIRA</th>
                <th style="width: 12%;">MISSÕES EXTERNAS /<br>AFASTAMENTOS DIVERSOS</th>
            </tr>
        </thead>
        <tbody>
            ${schedule!.personnel.map(person => {
              const getRankClass = (rank: string) => {
                if (rank.includes('SGT')) return 'rank-sgt';
                if (rank.includes('CB')) return 'rank-cb';
                if (rank.includes('SD')) return 'rank-sd';
                return 'rank-officer';
              };
              
              const getAbsencesForType = (type: string) => {
                return person.absences
                  .filter(abs => abs.absence_type === type)
                  .map(abs => {
                    if (abs.day_of_week && abs.period) {
                      return `${abs.day_of_week} - ${abs.period}`;
                    } else if (abs.day_of_week) {
                      return abs.day_of_week;
                    } else if (abs.period) {
                      return abs.period;
                    } else if (abs.description) {
                      return abs.description;
                    }
                    return 'Configurado';
                  })
                  .join('<br>');
              };
              
              return `
                <tr>
                    <td class="personnel-cell">
                        <span class="rank ${getRankClass(person.rank)}">${person.rank}</span>
                        <strong>${person.name}</strong>
                    </td>
                    <td><strong>${person.re_number}</strong></td>
                    <td class="full-leave">${getAbsencesForType('full_leave') || ''}</td>
                    <td class="half-leave">${getAbsencesForType('half_leave_1') || ''}</td>
                    <td class="half-leave">${getAbsencesForType('half_leave_2') || ''}</td>
                    <td class="physical-activity">${getAbsencesForType('physical_activity_tue') || ''}</td>
                    <td class="physical-activity">${getAbsencesForType('physical_activity_thu') || ''}</td>
                    <td class="external-mission">${getAbsencesForType('external_mission') || ''}</td>
                </tr>
              `;
            }).join('')}
        </tbody>
    </table>
    
    
    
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
    a.download = `escala-afastamentos-${formatDate(schedule!.week_start_date)}-${formatDate(schedule!.week_end_date)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center py-16">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (error || !schedule) {
    return (
      <Layout>
        <div className="text-center py-16">
          <p className="text-red-600">Erro ao carregar a escala</p>
          <Link to="/admin" className="text-blue-600 hover:underline mt-2 inline-block">
            Voltar ao início
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              to="/admin"
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-slate-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {schedule.title || `Escala Semanal`}
              </h1>
              <p className="text-slate-600 flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(schedule.week_start_date)} - {formatDate(schedule.week_end_date)}</span>
              </p>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={generateReport}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Schedule Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">
              AFASTAMENTOS E MISSÕES DAS PRAÇAS DO 19ºGB
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-red-600 text-white">
                  <th className="p-3 text-left font-bold border border-slate-300">PRAÇA</th>
                  <th className="p-3 text-center font-bold border border-slate-300 whitespace-nowrap">RE</th>
                  <th className="p-3 text-center font-bold border border-slate-300">FOLGA INTEIRA</th>
                  <th className="p-3 text-center font-bold border border-slate-300">½ FOLGA (1)</th>
                  <th className="p-3 text-center font-bold border border-slate-300">½ FOLGA (2)</th>
                  <th className="p-3 text-center font-bold border border-slate-300">ATIVIDADE FÍSICA TERÇA-FEIRA</th>
                  <th className="p-3 text-center font-bold border border-slate-300">ATIVIDADE FÍSICA QUINTA-FEIRA</th>
                  <th className="p-3 text-center font-bold border border-slate-300">MISSÕES EXTERNAS / AFASTAMENTOS DIVERSOS</th>
                </tr>
              </thead>
              <tbody>
                {schedule.personnel.map((person) => (
                  <tr key={person.id} className="hover:bg-slate-50">
                    <td className="p-3 border border-slate-300">
                      <div className="flex items-center space-x-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getRankColor(person.rank)}`}>
                          {person.rank}
                        </span>
                        <span className="font-medium text-slate-900">{person.name}</span>
                      </div>
                    </td>
                    <td className="p-3 border border-slate-300 text-center font-medium whitespace-nowrap">
                      {person.re_number}
                    </td>
                    <AbsenceCell
                      absences={person.absences}
                      personnelId={person.id}
                      scheduleId={schedule.id}
                      columnType="full_leave"
                      onAddAbsence={createAbsenceMutation.mutate}
                      onDeleteAbsence={deleteAbsenceMutation.mutate}
                    />
                    <AbsenceCell
                      absences={person.absences}
                      personnelId={person.id}
                      scheduleId={schedule.id}
                      columnType="half_leave_1"
                      onAddAbsence={createAbsenceMutation.mutate}
                      onDeleteAbsence={deleteAbsenceMutation.mutate}
                    />
                    <AbsenceCell
                      absences={person.absences}
                      personnelId={person.id}
                      scheduleId={schedule.id}
                      columnType="half_leave_2"
                      onAddAbsence={createAbsenceMutation.mutate}
                      onDeleteAbsence={deleteAbsenceMutation.mutate}
                    />
                    <AbsenceCell
                      absences={person.absences}
                      personnelId={person.id}
                      scheduleId={schedule.id}
                      columnType="physical_activity_tue"
                      onAddAbsence={createAbsenceMutation.mutate}
                      onDeleteAbsence={deleteAbsenceMutation.mutate}
                    />
                    <AbsenceCell
                      absences={person.absences}
                      personnelId={person.id}
                      scheduleId={schedule.id}
                      columnType="physical_activity_thu"
                      onAddAbsence={createAbsenceMutation.mutate}
                      onDeleteAbsence={deleteAbsenceMutation.mutate}
                    />
                    <AbsenceCell
                      absences={person.absences}
                      personnelId={person.id}
                      scheduleId={schedule.id}
                      columnType="external_mission"
                      onAddAbsence={createAbsenceMutation.mutate}
                      onDeleteAbsence={deleteAbsenceMutation.mutate}
                    />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Instruções de Uso</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• <strong>Todos os militares</strong> podem cadastrar afastamentos para qualquer militar da escala</li>
            <li>• Clique no ícone "+" para adicionar informações de afastamento</li>
            <li>• Clique no ícone "✕" para remover informações existentes</li>
            <li>• <strong>Folgas:</strong> selecione o dia da semana no combo box</li>
            <li>• <strong>Atividade física:</strong> escolha manhã ou tarde no combo box</li>
            <li>• <strong>Missões externas:</strong> digite a descrição e pressione Enter</li>
            <li>• As células têm cores diferentes para facilitar a identificação das colunas</li>
            <li>• Use o botão "Download" para gerar uma versão para impressão</li>
            <li>• <strong>Dias úteis:</strong> as escalas contemplam apenas de segunda a sexta-feira</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
