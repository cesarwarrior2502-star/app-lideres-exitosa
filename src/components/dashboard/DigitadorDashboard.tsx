import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, 
  CalendarDays, 
  UserCheck, 
  PlusCircle, 
  Search, 
  FilePlus, 
  ArrowRight,
  MapPin,
  Clock
} from 'lucide-react';
import { TabType } from '../layout/Sidebar';

interface DigitadorDashboardProps {
  setActiveTab: (tab: TabType) => void;
  onOpenNewLeaderModal: () => void;
}

export const DigitadorDashboard: React.FC<DigitadorDashboardProps> = ({
  setActiveTab,
  onOpenNewLeaderModal
}) => {
  const { currentUser, appState } = useAuth();

  if (!currentUser) return null;

  // Filter records created by this digitador
  const myLeaders = appState.leaders.filter(l => l.createdById === currentUser.id);
  const myMeetings = appState.meetings.filter(m => m.createdById === currentUser.id);
  const myAttendees = appState.attendees.filter(a => a.createdById === currentUser.id);

  const barrioMap = new Map(appState.barrios.map(b => [b.id, b.name]));

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs bg-emerald-500/20 text-emerald-300 font-bold px-2.5 py-1 rounded-full uppercase border border-emerald-500/30">
            Módulo Digitador
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-2">
            ¡Hola, {currentUser.fullName}!
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Gestione y registre líderes comunitarios, programe reuniones territoriales y registre asistentes con validación automática de datos.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNewLeaderModal}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Registrar Nuevo Líder</span>
          </button>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={onOpenNewLeaderModal}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-3 group-hover:scale-110 transition-transform">
            <PlusCircle className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-sm group-hover:text-blue-600 transition">
            1. Registrar Nuevo Líder
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Ingresar nombre, cédula, celular, dirección y barrio del líder.
          </p>
        </button>

        <button
          onClick={() => setActiveTab('search')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-md transition text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-3 group-hover:scale-110 transition-transform">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-sm group-hover:text-indigo-600 transition">
            2. Búsqueda Rápida
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Buscar por cédula, celular, nombre de líder o asistente.
          </p>
        </button>

        <button
          onClick={() => setActiveTab('leaders')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-3 group-hover:scale-110 transition-transform">
            <CalendarDays className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-sm group-hover:text-emerald-600 transition">
            3. Programar Reunión / Asistentes
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Vincular reuniones y asistentes a un líder existente.
          </p>
        </button>
      </div>

      {/* Personal Production Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Mis Líderes Registrados</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{myLeaders.length}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Mis Reuniones Registradas</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{myMeetings.length}</p>
            </div>
            <CalendarDays className="w-8 h-8 text-indigo-500" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Mis Asistentes Registrados</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{myAttendees.length}</p>
            </div>
            <UserCheck className="w-8 h-8 text-emerald-500" />
          </div>
        </div>

      </div>

      {/* My Recent Registrations */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            Mis Líderes Recientes
          </h3>
          <button
            onClick={() => setActiveTab('leaders')}
            className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"
          >
            Ver todos mis líderes <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-50">
                <th className="py-2.5 px-3">Líder</th>
                <th className="py-2.5 px-3">Cédula</th>
                <th className="py-2.5 px-3">Celular</th>
                <th className="py-2.5 px-3">Barrio</th>
                <th className="py-2.5 px-3">Fecha Registro</th>
                <th className="py-2.5 px-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {myLeaders.slice(0, 5).map(l => (
                <tr key={l.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-3 font-semibold text-slate-900">{l.fullName}</td>
                  <td className="py-3 px-3 font-mono">{l.cedula}</td>
                  <td className="py-3 px-3">{l.phone}</td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {barrioMap.get(l.barrioId) || l.barrioName || 'N/A'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {new Date(l.createdAt).toLocaleDateString('es-CO')}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setActiveTab('leaders')}
                      className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold px-2.5 py-1 rounded transition"
                    >
                      Gestionar
                    </button>
                  </td>
                </tr>
              ))}
              {myLeaders.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400 text-xs">
                    Usted aún no ha registrado líderes. Presione "Registrar Nuevo Líder" para comenzar.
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
