import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Barrio } from '../../types';
import { logAuditAction } from '../../services/storage';
import { MapPin, Plus, Edit3, Power, Trash2, X, Search, CheckCircle2 } from 'lucide-react';

export const BarriosManager: React.FC = () => {
  const { currentUser, appState, updateAppState, hasAdminRole } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBarrio, setEditingBarrio] = useState<Barrio | null>(null);

  const [name, setName] = useState('');
  const [comuna, setComuna] = useState('');

  const [searchTerm, setSearchTerm] = useState('');

  if (!currentUser || !hasAdminRole) {
    return (
      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl">
        <p className="font-bold">Acceso restringido</p>
        <p className="text-xs mt-1">Este módulo requiere permisos de Administrador.</p>
      </div>
    );
  }

  const handleOpenCreateModal = () => {
    setEditingBarrio(null);
    setName('');
    setComuna('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (b: Barrio) => {
    setEditingBarrio(b);
    setName(b.name);
    setComuna(b.comuna || '');
    setIsModalOpen(true);
  };

  const handleSubmitBarrio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingBarrio) {
      // Edit
      const updatedBarrio: Barrio = {
        ...editingBarrio,
        name: name.trim(),
        comuna: comuna.trim()
      };

      const updatedBarrios = appState.barrios.map(b =>
        b.id === editingBarrio.id ? updatedBarrio : b
      );

      updateAppState({ ...appState, barrios: updatedBarrios });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'EDITAR',
        'BARRIO',
        `Actualizó el barrio "${updatedBarrio.name}".`,
        updatedBarrio.id
      );
    } else {
      // Create
      const newBarrio: Barrio = {
        id: `br-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        name: name.trim(),
        comuna: comuna.trim(),
        active: true,
        createdAt: new Date().toISOString()
      };

      const updatedBarrios = [...appState.barrios, newBarrio];
      updateAppState({ ...appState, barrios: updatedBarrios });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'CREAR',
        'BARRIO',
        `Registró un nuevo barrio "${newBarrio.name}".`,
        newBarrio.id
      );
    }

    setIsModalOpen(false);
  };

  const handleToggleActive = (b: Barrio) => {
    const updatedBarrio = { ...b, active: !b.active };
    const updatedBarrios = appState.barrios.map(item => (item.id === b.id ? updatedBarrio : item));

    updateAppState({ ...appState, barrios: updatedBarrios });

    logAuditAction(
      { id: currentUser.id, username: currentUser.username },
      updatedBarrio.active ? 'ACTIVAR' : 'DESACTIVAR',
      'BARRIO',
      `${updatedBarrio.active ? 'Activó' : 'Desactivó'} el barrio "${b.name}".`,
      b.id
    );
  };

  const handleDeleteBarrio = (b: Barrio) => {
    const isUsedInLeaders = appState.leaders.some(l => l.barrioId === b.id);
    const isUsedInMeetings = appState.meetings.some(m => m.barrioId === b.id);
    const isUsedInAttendees = appState.attendees.some(a => a.barrioId === b.id);

    if (isUsedInLeaders || isUsedInMeetings || isUsedInAttendees) {
      alert(`No se puede eliminar el barrio "${b.name}" porque tiene líderes, reuniones o asistentes registrados. Puede desactivarlo en su lugar.`);
      return;
    }

    if (confirm(`¿Está seguro de eliminar el barrio "${b.name}"?`)) {
      const updatedBarrios = appState.barrios.filter(item => item.id !== b.id);
      updateAppState({ ...appState, barrios: updatedBarrios });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'ELIMINAR',
        'BARRIO',
        `Eliminó el barrio "${b.name}".`,
        b.id
      );
    }
  };

  const filteredBarrios = appState.barrios.filter(b =>
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (b.comuna && b.comuna.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <MapPin className="w-6 h-6 text-indigo-600" />
            Administración de Barrios y Territorios
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Gestione la lista de barrios habilitados para la asignación de líderes y reuniones.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md shadow-indigo-600/30 transition self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Barrio</span>
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar barrio o comuna..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Barrios Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBarrios.map(b => {
          const leaderCount = appState.leaders.filter(l => l.barrioId === b.id).length;
          const meetingCount = appState.meetings.filter(m => m.barrioId === b.id).length;

          return (
            <div
              key={b.id}
              className={`p-5 rounded-2xl border ${
                b.active ? 'bg-white border-slate-200' : 'bg-slate-50/80 border-slate-300 opacity-70'
              } shadow-xs space-y-3`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">{b.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">{b.comuna || 'Sin comuna asignada'}</p>
                </div>
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                    b.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {b.active ? 'Habilitado' : 'Deshabilitado'}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-600 pt-2 border-t border-slate-100 font-medium">
                <span>Líderes: <strong className="text-blue-600">{leaderCount}</strong></span>
                <span>Reuniones: <strong className="text-indigo-600">{meetingCount}</strong></span>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  onClick={() => handleOpenEditModal(b)}
                  className="p-1.5 text-slate-600 hover:text-blue-600 rounded border border-slate-200 transition"
                  title="Editar nombre/comuna"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => handleToggleActive(b)}
                  className={`p-1.5 rounded border transition ${
                    b.active
                      ? 'text-rose-600 hover:bg-rose-50 border-rose-200'
                      : 'text-emerald-600 hover:bg-emerald-50 border-emerald-200'
                  }`}
                  title={b.active ? 'Deshabilitar barrio' : 'Habilitar barrio'}
                >
                  <Power className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => handleDeleteBarrio(b)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded border border-slate-200 transition"
                  title="Eliminar barrio"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Barrio Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600" />
                {editingBarrio ? 'Editar Barrio' : 'Agregar Barrio'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitBarrio} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nombre del Barrio *</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="ej. Belén, Laureles, El Poblado"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Comuna o Zona (Opcional)</label>
                <input
                  type="text"
                  value={comuna}
                  onChange={e => setComuna(e.target.value)}
                  placeholder="ej. Comuna 16"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-2 rounded-lg border text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-bold"
                >
                  Guardar Barrio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
