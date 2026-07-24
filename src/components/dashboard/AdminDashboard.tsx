import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, 
  CalendarDays, 
  UserCheck, 
  UserCog, 
  Building2, 
  MapPin, 
  PlusCircle, 
  ArrowUpRight,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import { TabType } from '../layout/Sidebar';

interface AdminDashboardProps {
  setActiveTab: (tab: TabType) => void;
  onOpenNewLeaderModal: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  setActiveTab,
  onOpenNewLeaderModal
}) => {
  const { appState } = useAuth();

  const totalLeaders = appState.leaders.length;
  const totalMeetings = appState.meetings.length;
  const totalAttendees = appState.attendees.length;
  const activeUsers = appState.users.filter(u => u.active).length;

  // Calculate registrations per digitador
  const digitadores = appState.users.filter(u => u.role === 'DIGITADOR');
  const digitadorStats = digitadores.map(d => {
    const leaderCount = appState.leaders.filter(l => l.createdById === d.id).length;
    const meetingCount = appState.meetings.filter(m => m.createdById === d.id).length;
    const attendeeCount = appState.attendees.filter(a => a.createdById === d.id).length;
    const totalRegistros = leaderCount + meetingCount + attendeeCount;

    return {
      id: d.id,
      fullName: d.fullName,
      username: d.username,
      active: d.active,
      leaderCount,
      meetingCount,
      attendeeCount,
      totalRegistros
    };
  });

  // Calculate top barrios by leaders and meetings
  const barrioMap = new Map(appState.barrios.map(b => [b.id, b.name]));
  const barrioCounts: Record<string, number> = {};
  appState.leaders.forEach(l => {
    const name = barrioMap.get(l.barrioId) || l.barrioName || 'Otros';
    barrioCounts[name] = (barrioCounts[name] || 0) + 1;
  });
  appState.meetings.forEach(m => {
    const name = barrioMap.get(m.barrioId) || m.barrioName || 'Otros';
    barrioCounts[name] = (barrioCounts[name] || 0) + 1;
  });

  const topBarrios = Object.entries(barrioCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Panel de Control Administrador
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
            Monitoreo en tiempo real de líderes, reuniones territoriales, asistentes digitados y rendimiento de digitadores.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNewLeaderModal}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Registrar Líder</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-700 transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Reportes</span>
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Líderes */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Total Líderes
              </p>
              <p className="text-3xl font-black text-slate-900 mt-1">
                {totalLeaders}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
            <span>Registrados en el sistema</span>
            <button
              onClick={() => setActiveTab('leaders')}
              className="text-blue-600 font-semibold hover:underline flex items-center gap-0.5"
            >
              Ver todos <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Total Reuniones */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Total Reuniones
              </p>
              <p className="text-3xl font-black text-slate-900 mt-1">
                {totalMeetings}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <CalendarDays className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
            <span>Reuniones territoriales</span>
            <button
              onClick={() => setActiveTab('leaders')}
              className="text-indigo-600 font-semibold hover:underline flex items-center gap-0.5"
            >
              Ver agenda <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Total Asistentes */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Total Asistentes
              </p>
              <p className="text-3xl font-black text-slate-900 mt-1">
                {totalAttendees}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
            <span>Personas vinculadas</span>
            <button
              onClick={() => setActiveTab('reports')}
              className="text-emerald-600 font-semibold hover:underline flex items-center gap-0.5"
            >
              Exportar lista <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Total Usuarios Activos */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Usuarios Activos
              </p>
              <p className="text-3xl font-black text-slate-900 mt-1">
                {activeUsers}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <UserCog className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
            <span>De {appState.users.length} cuentas registradas</span>
            <button
              onClick={() => setActiveTab('users')}
              className="text-amber-600 font-semibold hover:underline flex items-center gap-0.5"
            >
              Gestionar <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>

      {/* Breakdown Section: Digitation per Digitador & Top Barrios */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cantidad de Registros por Digitador */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Cantidad de Registros por Digitador
              </h3>
              <p className="text-xs text-slate-500">
                Desglose detallado de la producción de cada usuario digitador.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('users')}
              className="text-xs text-blue-600 hover:underline font-semibold"
            >
              Administrar Digitadores
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-50">
                  <th className="py-2.5 px-3">Digitador</th>
                  <th className="py-2.5 px-3 text-center">Estado</th>
                  <th className="py-2.5 px-3 text-center">Líderes</th>
                  <th className="py-2.5 px-3 text-center">Reuniones</th>
                  <th className="py-2.5 px-3 text-center">Asistentes</th>
                  <th className="py-2.5 px-3 text-right">Total Registros</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {digitadorStats.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      {d.fullName}
                      <span className="block text-[11px] text-slate-400 font-normal">@{d.username}</span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          d.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {d.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-medium text-slate-800">{d.leaderCount}</td>
                    <td className="py-3 px-3 text-center font-medium text-slate-800">{d.meetingCount}</td>
                    <td className="py-3 px-3 text-center font-medium text-slate-800">{d.attendeeCount}</td>
                    <td className="py-3 px-3 text-right font-black text-blue-600 text-sm">
                      {d.totalRegistros}
                    </td>
                  </tr>
                ))}
                {digitadorStats.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-slate-400 text-xs">
                      No hay digitadores registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Barrios Actividad */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <MapPin className="w-5 h-5 text-indigo-600" />
              Barrios con Más Actividad
            </h3>
            <button
              onClick={() => setActiveTab('barrios')}
              className="text-xs text-indigo-600 hover:underline font-semibold"
            >
              Ver Todos
            </button>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            Suma total de líderes y reuniones vinculadas por barrio.
          </p>

          <div className="space-y-3">
            {topBarrios.map(([barrioName, count], idx) => {
              const maxCount = topBarrios[0]?.[1] || 1;
              const pct = Math.round((count / maxCount) * 100);

              return (
                <div key={barrioName} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-800">
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 text-[10px] flex items-center justify-center font-bold">
                        {idx + 1}
                      </span>
                      {barrioName}
                    </span>
                    <span className="text-indigo-600 font-extrabold">{count} registros</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {topBarrios.length === 0 && (
              <p className="text-center py-6 text-slate-400 text-xs">
                Aún no hay registros asociados a barrios.
              </p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
