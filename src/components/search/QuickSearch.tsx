import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Search, 
  Users, 
  CalendarDays, 
  UserCheck, 
  MapPin, 
  Phone, 
  CreditCard, 
  Filter, 
  User as UserIcon,
  X,
  FileSpreadsheet
} from 'lucide-react';

export const QuickSearch: React.FC = () => {
  const { appState } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBarrio, setFilterBarrio] = useState('ALL');
  const [filterDigitador, setFilterDigitador] = useState('ALL');

  const barrioMap = new Map<string, string>(appState.barrios.map(b => [b.id, b.name]));
  const userMap = new Map<string, string>(appState.users.map(u => [u.id, u.fullName || u.username]));

  const cleanQuery = searchTerm.trim().toLowerCase();

  // Search Leaders
  const matchingLeaders = appState.leaders.filter(l => {
    if (filterBarrio !== 'ALL' && l.barrioId !== filterBarrio) return false;
    if (filterDigitador !== 'ALL' && l.createdById !== filterDigitador) return false;

    if (!cleanQuery) return true;

    const barrioName = (barrioMap.get(l.barrioId) || '').toLowerCase();
    const digitadorName = (userMap.get(l.createdById) || '').toLowerCase();

    return (
      l.fullName.toLowerCase().includes(cleanQuery) ||
      l.cedula.toLowerCase().includes(cleanQuery) ||
      l.phone.toLowerCase().includes(cleanQuery) ||
      l.address.toLowerCase().includes(cleanQuery) ||
      barrioName.includes(cleanQuery) ||
      digitadorName.includes(cleanQuery)
    );
  });

  // Search Meetings
  const matchingMeetings = appState.meetings.filter(m => {
    if (filterBarrio !== 'ALL' && m.barrioId !== filterBarrio) return false;
    if (filterDigitador !== 'ALL' && m.createdById !== filterDigitador) return false;

    if (!cleanQuery) return true;

    const leader = appState.leaders.find(l => l.id === m.liderId);
    const leaderName = (leader?.fullName || '').toLowerCase();
    const leaderCedula = (leader?.cedula || '').toLowerCase();
    const barrioName = (barrioMap.get(m.barrioId) || '').toLowerCase();
    const digitadorName = (userMap.get(m.createdById) || '').toLowerCase();

    return (
      m.place.toLowerCase().includes(cleanQuery) ||
      leaderName.includes(cleanQuery) ||
      leaderCedula.includes(cleanQuery) ||
      barrioName.includes(cleanQuery) ||
      digitadorName.includes(cleanQuery) ||
      (m.notes && m.notes.toLowerCase().includes(cleanQuery))
    );
  });

  // Search Attendees
  const matchingAttendees = appState.attendees.filter(a => {
    if (filterBarrio !== 'ALL' && a.barrioId !== filterBarrio) return false;
    if (filterDigitador !== 'ALL' && a.createdById !== filterDigitador) return false;

    if (!cleanQuery) return true;

    const barrioName = (barrioMap.get(a.barrioId) || '').toLowerCase();
    const digitadorName = (userMap.get(a.createdById) || '').toLowerCase();

    return (
      a.fullName.toLowerCase().includes(cleanQuery) ||
      a.cedula.toLowerCase().includes(cleanQuery) ||
      a.phone.toLowerCase().includes(cleanQuery) ||
      a.address.toLowerCase().includes(cleanQuery) ||
      barrioName.includes(cleanQuery) ||
      digitadorName.includes(cleanQuery)
    );
  });

  const activeBarrios = appState.barrios.filter(b => b.active);

  return (
    <div className="space-y-6">
      
      {/* Header & Search Bar Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Search className="w-6 h-6 text-blue-600" />
          Búsqueda Rápida Multisectorial
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Busque al instante por nombre, número de cédula, celular, dirección, barrio, asistente o usuario digitador.
        </p>

        {/* Input Box */}
        <div className="mt-4 relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Ingrese cédula, nombre de líder, celular, dirección, barrio o nombre de asistente..."
            className="w-full pl-12 pr-10 py-3 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm shadow-xs"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters Row */}
        <div className="mt-4 flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 text-xs">
          <span className="font-bold text-slate-600 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            Filtros:
          </span>

          {/* Barrio filter */}
          <div className="flex items-center gap-1.5">
            <label className="text-slate-500">Barrio:</label>
            <select
              value={filterBarrio}
              onChange={e => setFilterBarrio(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1 text-xs bg-slate-50 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Todos los barrios</option>
              {activeBarrios.map(b => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Digitador filter */}
          <div className="flex items-center gap-1.5">
            <label className="text-slate-500">Digitador:</label>
            <select
              value={filterDigitador}
              onChange={e => setFilterDigitador(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1 text-xs bg-slate-50 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Todos los digitadores</option>
              {appState.users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.fullName} ({u.username})
                </option>
              ))}
            </select>
          </div>

          {(filterBarrio !== 'ALL' || filterDigitador !== 'ALL' || searchTerm) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterBarrio('ALL');
                setFilterDigitador('ALL');
              }}
              className="text-blue-600 hover:underline font-semibold text-xs ml-auto"
            >
              Limpiar todos los filtros
            </button>
          )}
        </div>
      </div>

      {/* Results Tabs Counters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Líderes Encontrados</p>
              <p className="text-xl font-black text-slate-900">{matchingLeaders.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Reuniones Encontradas</p>
              <p className="text-xl font-black text-slate-900">{matchingMeetings.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Asistentes Encontrados</p>
              <p className="text-xl font-black text-slate-900">{matchingAttendees.length}</p>
            </div>
          </div>
        </div>

      </div>

      {/* Matching Leaders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="font-extrabold text-slate-900 text-base mb-3 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Líderes Registrados ({matchingLeaders.length})
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-50">
                <th className="py-2.5 px-3">Nombre Completo</th>
                <th className="py-2.5 px-3">Cédula</th>
                <th className="py-2.5 px-3">Celular</th>
                <th className="py-2.5 px-3">Dirección</th>
                <th className="py-2.5 px-3">Barrio</th>
                <th className="py-2.5 px-3">Digitador</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {matchingLeaders.map(l => (
                <tr key={l.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-3 font-semibold text-slate-900">{l.fullName}</td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-800">{l.cedula}</td>
                  <td className="py-3 px-3 font-mono">{l.phone}</td>
                  <td className="py-3 px-3">{l.address}</td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {barrioMap.get(l.barrioId) || l.barrioName || 'N/A'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {l.createdByName || userMap.get(l.createdById)}
                  </td>
                </tr>
              ))}
              {matchingLeaders.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-400 text-xs">
                    No se encontraron líderes con los criterios de búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Matching Attendees Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="font-extrabold text-slate-900 text-base mb-3 flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-emerald-600" />
          Asistentes a Reuniones ({matchingAttendees.length})
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-50">
                <th className="py-2.5 px-3">Nombre Asistente</th>
                <th className="py-2.5 px-3">Cédula</th>
                <th className="py-2.5 px-3">Celular</th>
                <th className="py-2.5 px-3">Dirección</th>
                <th className="py-2.5 px-3">Barrio</th>
                <th className="py-2.5 px-3">Reunión Asociada</th>
                <th className="py-2.5 px-3">Digitador</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {matchingAttendees.map(a => {
                const meeting = appState.meetings.find(m => m.id === a.reunionId);
                const leader = meeting ? appState.leaders.find(l => l.id === meeting.liderId) : null;

                return (
                  <tr key={a.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-3 font-semibold text-slate-900">{a.fullName}</td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-800">{a.cedula}</td>
                    <td className="py-3 px-3 font-mono">{a.phone}</td>
                    <td className="py-3 px-3">{a.address}</td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {barrioMap.get(a.barrioId) || a.barrioName || 'N/A'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      {meeting ? (
                        <div>
                          <p className="font-medium text-slate-800">{meeting.place}</p>
                          {leader && <p className="text-[10px] text-slate-500">Líder: {leader.fullName}</p>}
                        </div>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {a.createdByName || userMap.get(a.createdById)}
                    </td>
                  </tr>
                );
              })}
              {matchingAttendees.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-400 text-xs">
                    No se encontraron asistentes con los criterios de búsqueda.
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
