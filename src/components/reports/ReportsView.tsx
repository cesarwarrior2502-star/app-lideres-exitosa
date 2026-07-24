import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  compileReportData, 
  exportToExcel, 
  exportToPDF, 
  ReportFilterOptions 
} from '../../services/exportService';
import { 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Filter, 
  Building2, 
  Users, 
  UserCheck, 
  CalendarDays, 
  MapPin, 
  CheckCircle2 
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { appState } = useAuth();

  const [reportType, setReportType] = useState<'TODOS' | 'LIDER' | 'BARRIO' | 'DIGITADOR'>('TODOS');
  const [selectedLeaderId, setSelectedLeaderId] = useState('');
  const [selectedBarrioId, setSelectedBarrioId] = useState('');
  const [selectedDigitadorId, setSelectedDigitadorId] = useState('');

  const filterOptions: ReportFilterOptions = {
    type: reportType,
    leaderId: selectedLeaderId,
    barrioId: selectedBarrioId,
    digitadorId: selectedDigitadorId
  };

  const { rows, summary } = compileReportData(
    appState.leaders,
    appState.meetings,
    appState.attendees,
    appState.barrios,
    appState.users,
    filterOptions
  );

  const activeBarrios = appState.barrios.filter(b => b.active);

  const handleExportExcel = () => {
    exportToExcel(
      appState.leaders,
      appState.meetings,
      appState.attendees,
      appState.barrios,
      appState.users,
      filterOptions
    );
  };

  const handleExportPDF = () => {
    exportToPDF(
      appState.leaders,
      appState.meetings,
      appState.attendees,
      appState.barrios,
      appState.users,
      filterOptions
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            Módulo de Reportes e Informes
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Generación y exportación de consolidados oficiales en formato Excel (.xlsx) y PDF (.pdf).
          </p>
        </div>

        {/* Download Buttons */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/30 transition"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Excel</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-md shadow-slate-900/30 transition"
          >
            <FileText className="w-4 h-4 text-red-400" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Filter Parameters Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-600" />
          Configuración del Reporte
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Tipo de Reporte */}
          <div>
            <label className="block font-bold text-xs text-slate-700 mb-1">
              Criterio de Reporte:
            </label>
            <select
              value={reportType}
              onChange={e => {
                const val = e.target.value as any;
                setReportType(val);
                if (val === 'LIDER' && appState.leaders[0]) setSelectedLeaderId(appState.leaders[0].id);
                if (val === 'BARRIO' && activeBarrios[0]) setSelectedBarrioId(activeBarrios[0].id);
                if (val === 'DIGITADOR' && appState.users[0]) setSelectedDigitadorId(appState.users[0].id);
              }}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold bg-slate-50 text-slate-800 focus:ring-2 focus:ring-blue-500"
            >
              <option value="TODOS">Reporte Consolidad General</option>
              <option value="LIDER">Por Líder Específico</option>
              <option value="BARRIO">Por Barrio / Territorio</option>
              <option value="DIGITADOR">Por Usuario Digitador</option>
            </select>
          </div>

          {/* Conditional Sub-filters */}
          {reportType === 'LIDER' && (
            <div>
              <label className="block font-bold text-xs text-slate-700 mb-1">
                Seleccionar Líder:
              </label>
              <select
                value={selectedLeaderId}
                onChange={e => setSelectedLeaderId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium bg-white text-slate-900"
              >
                {appState.leaders.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.fullName} (C.C. {l.cedula})
                  </option>
                ))}
              </select>
            </div>
          )}

          {reportType === 'BARRIO' && (
            <div>
              <label className="block font-bold text-xs text-slate-700 mb-1">
                Seleccionar Barrio:
              </label>
              <select
                value={selectedBarrioId}
                onChange={e => setSelectedBarrioId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium bg-white text-slate-900"
              >
                {activeBarrios.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {reportType === 'DIGITADOR' && (
            <div>
              <label className="block font-bold text-xs text-slate-700 mb-1">
                Seleccionar Digitador:
              </label>
              <select
                value={selectedDigitadorId}
                onChange={e => setSelectedDigitadorId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium bg-white text-slate-900"
              >
                {appState.users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} (@{u.username})
                  </option>
                ))}
              </select>
            </div>
          )}

        </div>
      </div>

      {/* Summary Stats Strip */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-base text-slate-100">{summary.title}</h3>
          <p className="text-xs text-slate-400">
            Resumen consolidado listo para auditoría e impresión.
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            <span>Líderes: <strong className="text-white font-extrabold">{summary.totalLideres}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-indigo-400" />
            <span>Reuniones: <strong className="text-white font-extrabold">{summary.totalReuniones}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>Asistentes: <strong className="text-white font-extrabold">{summary.totalAsistentes}</strong></span>
          </div>
        </div>
      </div>

      {/* Report Live Table Preview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-extrabold text-slate-900 text-base">
            Vista Previa del Consolidado ({rows.length} filas)
          </h3>
          <span className="text-xs text-slate-400">
            Mostrando resultados compilados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-50">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Líder</th>
                <th className="py-2.5 px-3">Barrio Líder</th>
                <th className="py-2.5 px-3">Digitador</th>
                <th className="py-2.5 px-3">Lugar Reunión</th>
                <th className="py-2.5 px-3">Fecha Reunión</th>
                <th className="py-2.5 px-3">Asistente</th>
                <th className="py-2.5 px-3">Cédula Asist.</th>
                <th className="py-2.5 px-3">Barrio Asist.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {rows.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    {r.liderName}
                    <span className="block text-[10px] text-slate-400 font-mono">C.C. {r.liderCedula}</span>
                  </td>
                  <td className="py-2.5 px-3">{r.liderBarrio}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-800">{r.liderDigitador}</td>
                  <td className="py-2.5 px-3">{r.reunionLugar}</td>
                  <td className="py-2.5 px-3 text-slate-500">{r.reunionFecha}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{r.asistenteName}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">{r.asistenteCedula}</td>
                  <td className="py-2.5 px-3">{r.asistenteBarrio}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-slate-400">
                    No hay datos registrados que coincidan con los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
