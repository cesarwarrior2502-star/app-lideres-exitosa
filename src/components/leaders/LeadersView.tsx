import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Leader, Meeting, Attendee } from '../../types';
import { logAuditAction } from '../../services/storage';
import { LeaderModal } from './LeaderModal';
import { MeetingModal } from '../meetings/MeetingModal';
import { AttendeeModal } from '../meetings/AttendeeModal';
import { 
  Users, 
  CalendarDays, 
  UserCheck, 
  PlusCircle, 
  Edit3, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Phone, 
  CreditCard, 
  Filter, 
  Search,
  User as UserIcon,
  Clock,
  MessageSquare
} from 'lucide-react';

interface LeadersViewProps {
  isNewLeaderModalOpen: boolean;
  setIsNewLeaderModalOpen: (open: boolean) => void;
}

export const LeadersView: React.FC<LeadersViewProps> = ({
  isNewLeaderModalOpen,
  setIsNewLeaderModalOpen
}) => {
  const { currentUser, appState, updateAppState, canEditRecord, hasAdminRole } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBarrio, setSelectedBarrio] = useState('ALL');

  // Modals state
  const [editingLeader, setEditingLeader] = useState<Leader | null>(null);

  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [selectedLeaderForMeeting, setSelectedLeaderForMeeting] = useState<Leader | null>(null);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);

  const [attendeeModalOpen, setAttendeeModalOpen] = useState(false);
  const [selectedMeetingForAttendee, setSelectedMeetingForAttendee] = useState<Meeting | null>(null);
  const [editingAttendee, setEditingAttendee] = useState<Attendee | null>(null);

  // Expanded Leader cards state
  const [expandedLeaderIds, setExpandedLeaderIds] = useState<Set<string>>(new Set());

  const toggleExpandLeader = (id: string) => {
    const next = new Set(expandedLeaderIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setExpandedLeaderIds(next);
  };

  const barrioMap = new Map<string, string>(appState.barrios.map(b => [b.id, b.name]));
  const userMap = new Map<string, string>(appState.users.map(u => [u.id, u.fullName || u.username]));

  // Filter leaders
  const filteredLeaders = appState.leaders.filter(l => {
    if (selectedBarrio !== 'ALL' && l.barrioId !== selectedBarrio) return false;

    if (!searchTerm.trim()) return true;
    const query = searchTerm.toLowerCase().trim();

    const barrioName = (barrioMap.get(l.barrioId) || '').toLowerCase();
    const digitadorName = (userMap.get(l.createdById) || '').toLowerCase();

    return (
      l.fullName.toLowerCase().includes(query) ||
      l.cedula.toLowerCase().includes(query) ||
      l.phone.toLowerCase().includes(query) ||
      l.address.toLowerCase().includes(query) ||
      barrioName.includes(query) ||
      digitadorName.includes(query)
    );
  });

  // Delete Leader
  const handleDeleteLeader = (leader: Leader) => {
    if (!currentUser) return;
    if (!hasAdminRole && leader.createdById !== currentUser.id) {
      alert('Únicamente el administrador o el usuario que creó este registro pueden eliminarlo.');
      return;
    }

    if (confirm(`¿Está seguro de eliminar al líder "${leader.fullName}" (C.C. ${leader.cedula}) y todas sus reuniones asociadas?`)) {
      const leaderMeetings = appState.meetings.filter(m => m.liderId === leader.id);
      const meetingIds = new Set(leaderMeetings.map(m => m.id));

      const updatedLeaders = appState.leaders.filter(l => l.id !== leader.id);
      const updatedMeetings = appState.meetings.filter(m => m.liderId !== leader.id);
      const updatedAttendees = appState.attendees.filter(a => !meetingIds.has(a.reunionId));

      updateAppState({
        ...appState,
        leaders: updatedLeaders,
        meetings: updatedMeetings,
        attendees: updatedAttendees
      });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'ELIMINAR',
        'LIDER',
        `Eliminó al líder ${leader.fullName} (C.C. ${leader.cedula}) y sus datos asociados.`,
        leader.id
      );
    }
  };

  // Delete Meeting
  const handleDeleteMeeting = (meeting: Meeting) => {
    if (!currentUser) return;
    if (!hasAdminRole && meeting.createdById !== currentUser.id) {
      alert('Únicamente el administrador o el creador del registro pueden eliminar la reunión.');
      return;
    }

    if (confirm(`¿Está seguro de eliminar la reunión "${meeting.place}"?`)) {
      const updatedMeetings = appState.meetings.filter(m => m.id !== meeting.id);
      const updatedAttendees = appState.attendees.filter(a => a.reunionId !== meeting.id);

      updateAppState({
        ...appState,
        meetings: updatedMeetings,
        attendees: updatedAttendees
      });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'ELIMINAR',
        'REUNION',
        `Eliminó la reunión en "${meeting.place}".`,
        meeting.id
      );
    }
  };

  // Delete Attendee
  const handleDeleteAttendee = (attendee: Attendee) => {
    if (!currentUser) return;
    if (!hasAdminRole && attendee.createdById !== currentUser.id) {
      alert('Únicamente el administrador o el creador del registro pueden eliminar al asistente.');
      return;
    }

    if (confirm(`¿Está seguro de eliminar al asistente "${attendee.fullName}"?`)) {
      const updatedAttendees = appState.attendees.filter(a => a.id !== attendee.id);

      // decrement count
      const updatedMeetings = appState.meetings.map(m => {
        if (m.id === attendee.reunionId) {
          return { ...m, attendeesCount: Math.max(0, (m.attendeesCount || 1) - 1) };
        }
        return m;
      });

      updateAppState({
        ...appState,
        attendees: updatedAttendees,
        meetings: updatedMeetings
      });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'ELIMINAR',
        'ASISTENTE',
        `Eliminó al asistente ${attendee.fullName} (C.C. ${attendee.cedula}).`,
        attendee.id
      );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Controls Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            Gestión de Líderes, Reuniones y Asistentes
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Consulte la lista completa de líderes territoriales, gestione reuniones y controle los asistentes.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingLeader(null);
            setIsNewLeaderModalOpen(true);
          }}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md shadow-blue-600/30 transition self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Registrar Nuevo Líder</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Filtrar por nombre del líder, cédula, celular, dirección o digitador..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-600 whitespace-nowrap">Barrio:</label>
          <select
            value={selectedBarrio}
            onChange={e => setSelectedBarrio(e.target.value)}
            className="w-full sm:w-auto border border-slate-300 rounded-lg px-3 py-2 text-xs bg-slate-50 font-medium"
          >
            <option value="ALL">Todos los Barrios</option>
            {appState.barrios.filter(b => b.active).map(b => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Leaders List Accordion */}
      <div className="space-y-4">
        {filteredLeaders.map(leader => {
          const leaderMeetings = appState.meetings.filter(m => m.liderId === leader.id);
          const isExpanded = expandedLeaderIds.has(leader.id);
          const canEditThisLeader = canEditRecord(leader.createdById);

          return (
            <div
              key={leader.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition overflow-hidden"
            >
              {/* Leader Main Header */}
              <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-white via-slate-50/50 to-white">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-black text-base flex-shrink-0">
                    {leader.fullName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-slate-900 text-base">
                        {leader.fullName}
                      </h3>
                      <span className="text-xs bg-slate-100 text-slate-700 font-mono font-bold px-2 py-0.5 rounded border border-slate-200">
                        C.C. {leader.cedula}
                      </span>
                      <span className="text-[11px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {barrioMap.get(leader.barrioId) || leader.barrioName || 'N/A'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1.5">
                      <span className="flex items-center gap-1 font-mono">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {leader.phone}
                      </span>
                      <span>Dirección: <strong className="text-slate-700">{leader.address}</strong></span>
                      <span>Digitado por: <strong className="text-slate-700">{leader.createdByName || userMap.get(leader.createdById)}</strong></span>
                    </div>

                    {leader.notes && (
                      <p className="text-xs text-slate-600 bg-amber-50/60 p-2 rounded-lg border border-amber-100 mt-2 font-medium">
                        💬 {leader.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Leader Actions */}
                <div className="flex items-center space-x-2 self-end md:self-center flex-shrink-0">
                  <button
                    onClick={() => {
                      setSelectedLeaderForMeeting(leader);
                      setEditingMeeting(null);
                      setMeetingModalOpen(true);
                    }}
                    className="flex items-center space-x-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-3 py-1.5 rounded-lg border border-indigo-200 transition text-xs"
                    title="Registrar una reunión con este líder"
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    <span>+ Nueva Reunión</span>
                  </button>

                  {canEditThisLeader && (
                    <button
                      onClick={() => {
                        setEditingLeader(leader);
                        setIsNewLeaderModalOpen(true);
                      }}
                      className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200 transition"
                      title="Editar información del líder"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}

                  {(hasAdminRole || leader.createdById === currentUser?.id) && (
                    <button
                      onClick={() => handleDeleteLeader(leader)}
                      className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition"
                      title="Eliminar líder"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => toggleExpandLeader(leader.id)}
                    className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-1.5 rounded-lg transition text-xs"
                  >
                    <span>Reuniones ({leaderMeetings.length})</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Accordion Meetings Content */}
              {isExpanded && (
                <div className="border-t border-slate-200 bg-slate-50/70 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4 text-indigo-600" />
                      Reuniones del Líder ({leaderMeetings.length})
                    </h4>

                    <button
                      onClick={() => {
                        setSelectedLeaderForMeeting(leader);
                        setEditingMeeting(null);
                        setMeetingModalOpen(true);
                      }}
                      className="text-xs text-indigo-600 hover:underline font-bold flex items-center gap-1"
                    >
                      + Registrar otra reunión
                    </button>
                  </div>

                  {leaderMeetings.map(meeting => {
                    const meetingAttendees = appState.attendees.filter(a => a.reunionId === meeting.id);
                    const canEditThisMeeting = canEditRecord(meeting.createdById);

                    return (
                      <div
                        key={meeting.id}
                        className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3"
                      >
                        {/* Meeting Top Details */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                          <div>
                            <p className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                              {meeting.place}
                              <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                                {barrioMap.get(meeting.barrioId) || meeting.barrioName || 'N/A'}
                              </span>
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                              <span>📅 {meeting.date ? new Date(meeting.date).toLocaleString('es-CO') : 'Sin fecha'}</span>
                              <span>•</span>
                              <span>Digitado por: <strong>{meeting.createdByName || userMap.get(meeting.createdById)}</strong></span>
                            </p>
                            {meeting.notes && (
                              <p className="text-xs text-slate-600 italic mt-1">"{meeting.notes}"</p>
                            )}
                          </div>

                          {/* Meeting Actions */}
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => {
                                setSelectedMeetingForAttendee(meeting);
                                setEditingAttendee(null);
                                setAttendeeModalOpen(true);
                              }}
                              className="flex items-center space-x-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg border border-emerald-200 text-xs transition"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>+ Asistente</span>
                            </button>

                            {canEditThisMeeting && (
                              <button
                                onClick={() => {
                                  setSelectedLeaderForMeeting(leader);
                                  setEditingMeeting(meeting);
                                  setMeetingModalOpen(true);
                                }}
                                className="p-1.5 text-slate-500 hover:text-blue-600 rounded border border-slate-200 transition"
                                title="Editar reunión"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {(hasAdminRole || meeting.createdById === currentUser?.id) && (
                              <button
                                onClick={() => handleDeleteMeeting(meeting)}
                                className="p-1.5 text-slate-500 hover:text-rose-600 rounded border border-slate-200 transition"
                                title="Eliminar reunión"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Attendees List inside Meeting */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                              Asistentes Registrados ({meetingAttendees.length})
                            </p>
                          </div>

                          {meetingAttendees.length > 0 ? (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse">
                                <thead>
                                  <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase bg-slate-50">
                                    <th className="py-1.5 px-2">Nombre Asistente</th>
                                    <th className="py-1.5 px-2">Cédula</th>
                                    <th className="py-1.5 px-2">Celular</th>
                                    <th className="py-1.5 px-2">Barrio</th>
                                    <th className="py-1.5 px-2 text-right">Acción</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                  {meetingAttendees.map(att => (
                                    <tr key={att.id} className="hover:bg-slate-50/80 transition">
                                      <td className="py-2 px-2 font-semibold text-slate-800">{att.fullName}</td>
                                      <td className="py-2 px-2 font-mono text-slate-600">{att.cedula}</td>
                                      <td className="py-2 px-2 font-mono text-slate-600">{att.phone}</td>
                                      <td className="py-2 px-2 text-slate-600">
                                        {barrioMap.get(att.barrioId) || att.barrioName || 'N/A'}
                                      </td>
                                      <td className="py-2 px-2 text-right">
                                        <div className="flex items-center justify-end space-x-1">
                                          {canEditRecord(att.createdById) && (
                                            <button
                                              onClick={() => {
                                                setSelectedMeetingForAttendee(meeting);
                                                setEditingAttendee(att);
                                                setAttendeeModalOpen(true);
                                              }}
                                              className="p-1 text-slate-400 hover:text-blue-600 transition"
                                            >
                                              <Edit3 className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                          {(hasAdminRole || att.createdById === currentUser?.id) && (
                                            <button
                                              onClick={() => handleDeleteAttendee(att)}
                                              className="p-1 text-slate-400 hover:text-rose-600 transition"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <p className="text-xs text-slate-400 italic py-2">
                              Aún no hay asistentes registrados para esta reunión. Haga clic en "+ Asistente" para agregar personas.
                            </p>
                          )}
                        </div>

                      </div>
                    );
                  })}

                  {leaderMeetings.length === 0 && (
                    <div className="text-center py-6 bg-white rounded-xl border border-dashed border-slate-300">
                      <p className="text-xs text-slate-500 font-medium">
                        Este líder no tiene reuniones registradas actualmente.
                      </p>
                      <button
                        onClick={() => {
                          setSelectedLeaderForMeeting(leader);
                          setEditingMeeting(null);
                          setMeetingModalOpen(true);
                        }}
                        className="mt-2 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg transition"
                      >
                        Registrar Primera Reunión
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>
          );
        })}

        {filteredLeaders.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-extrabold text-slate-800 text-base">No se encontraron líderes</h3>
            <p className="text-xs text-slate-500 mt-1">
              Ajuste los criterios de búsqueda o haga clic en "Registrar Nuevo Líder".
            </p>
          </div>
        )}
      </div>

      {/* Leader Modal */}
      <LeaderModal
        isOpen={isNewLeaderModalOpen}
        onClose={() => {
          setIsNewLeaderModalOpen(false);
          setEditingLeader(null);
        }}
        leaderToEdit={editingLeader}
      />

      {/* Meeting Modal */}
      {selectedLeaderForMeeting && (
        <MeetingModal
          isOpen={meetingModalOpen}
          onClose={() => {
            setMeetingModalOpen(false);
            setSelectedLeaderForMeeting(null);
            setEditingMeeting(null);
          }}
          leader={selectedLeaderForMeeting}
          meetingToEdit={editingMeeting}
        />
      )}

      {/* Attendee Modal */}
      {selectedMeetingForAttendee && (
        <AttendeeModal
          isOpen={attendeeModalOpen}
          onClose={() => {
            setAttendeeModalOpen(false);
            setSelectedMeetingForAttendee(null);
            setEditingAttendee(null);
          }}
          meeting={selectedMeetingForAttendee}
          attendeeToEdit={editingAttendee}
        />
      )}

    </div>
  );
};
