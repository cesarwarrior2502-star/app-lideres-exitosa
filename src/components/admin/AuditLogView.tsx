import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { History, Search, Shield, Filter, Calendar } from 'lucide-react';

export const AuditLogView: React.FC = () => {
  const { currentUser, appState, hasAdminRole } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');

  if (!currentUser || !hasAdminRole) {
    return (
      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl">
        <p className="font-bold">Acceso restringido</p>
        <p className="text-xs mt-1">Este módulo requiere permisos de Administrador.</p>
      </div>
    );
  }

  const logs = appState.auditLogs || [];

  const filteredLogs = logs.filter(log => {
    if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;

    if (!searchTerm.trim()) return true;
    const query = searchTerm.toLowerCase();

    return (
      log.username.toLowerCase().includes(query) ||
      log.details.toLowerCase().includes(query) ||
      log.entity.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <History className="w-6 h-6 text-slate-800" />
          Registro de Auditoría y Control del Sistema
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Trazabilidad completa de acciones, creaciones, ediciones, eliminaciones y accesos de usuarios.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por usuario, entidad o detalle..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-800"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="font-bold text-slate-600">Acción:</label>
          <select
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 bg-slate-50 font-semibold"
          >
            <option value="ALL">Todas las acciones</option>
            <option value="CREAR">Creaciones</option>
            <option value="EDITAR">Ediciones</option>
            <option value="ELIMINAR">Eliminaciones</option>
            <option value="ACTIVAR">Activaciones</option>
            <option value="DESACTIVAR">Desactivaciones</option>
            <option value="RESTABLECER_PASS">Restablecer Clave</option>
            <option value="LOGIN">Inicios de Sesión</option>
          </select>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-50">
                <th className="py-2.5 px-3">Fecha y Hora</th>
                <th className="py-2.5 px-3">Usuario</th>
                <th className="py-2.5 px-3">Acción</th>
                <th className="py-2.5 px-3">Entidad</th>
                <th className="py-2.5 px-3">Detalles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">
                    {new Date(log.timestamp).toLocaleString('es-CO')}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">@{log.username}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        log.action === 'CREAR'
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.action === 'EDITAR'
                          ? 'bg-blue-100 text-blue-800'
                          : log.action === 'ELIMINAR'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{log.entity}</td>
                  <td className="py-2.5 px-3 text-slate-600">{log.details}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    No hay registros de auditoría que coincidan.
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
