import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Meeting, Leader } from '../../types';
import { validateMeetingForm, logAuditAction } from '../../services/storage';
import { X, CalendarDays, MapPin, Building, FileText, AlertCircle, Save } from 'lucide-react';

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  leader: Leader;
  meetingToEdit?: Meeting | null;
}

export const MeetingModal: React.FC<MeetingModalProps> = ({
  isOpen,
  onClose,
  leader,
  meetingToEdit
}) => {
  const { currentUser, appState, updateAppState } = useAuth();

  const [place, setPlace] = useState('');
  const [barrioId, setBarrioId] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const activeBarrios = appState.barrios.filter(b => b.active);

  useEffect(() => {
    if (meetingToEdit) {
      setPlace(meetingToEdit.place);
      setBarrioId(meetingToEdit.barrioId);
      setDate(meetingToEdit.date ? meetingToEdit.date.slice(0, 16) : '');
      setNotes(meetingToEdit.notes || '');
    } else {
      setPlace('');
      setBarrioId(leader.barrioId || activeBarrios[0]?.id || '');
      // default now datetime format ISO YYYY-MM-DDTHH:mm
      const nowISO = new Date().toISOString().slice(0, 16);
      setDate(nowISO);
      setNotes('');
    }
    setErrors({});
  }, [meetingToEdit, leader, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateMeetingForm({ place, barrioId });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const selectedBarrio = appState.barrios.find(b => b.id === barrioId);
    const barrioName = selectedBarrio?.name || '';

    if (meetingToEdit) {
      // Edit meeting
      const updatedMeeting: Meeting = {
        ...meetingToEdit,
        place: place.trim(),
        barrioId,
        barrioName,
        date: date || new Date().toISOString(),
        notes: notes.trim(),
        updatedAt: new Date().toISOString()
      };

      const updatedMeetings = appState.meetings.map(m =>
        m.id === meetingToEdit.id ? updatedMeeting : m
      );

      updateAppState({ ...appState, meetings: updatedMeetings });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'EDITAR',
        'REUNION',
        `Actualizó la reunión "${updatedMeeting.place}" con el líder ${leader.fullName}.`,
        updatedMeeting.id
      );
    } else {
      // Create new meeting
      const newMeeting: Meeting = {
        id: `mtg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        liderId: leader.id,
        liderName: leader.fullName,
        liderCedula: leader.cedula,
        place: place.trim(),
        barrioId,
        barrioName,
        date: date || new Date().toISOString(),
        notes: notes.trim(),
        createdById: currentUser.id,
        createdByName: currentUser.fullName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attendeesCount: 0
      };

      const updatedMeetings = [newMeeting, ...appState.meetings];
      updateAppState({ ...appState, meetings: updatedMeetings });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'CREAR',
        'REUNION',
        `Registró nueva reunión en "${newMeeting.place}" con el líder ${leader.fullName}.`,
        newMeeting.id
      );
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <CalendarDays className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-base">
                {meetingToEdit ? 'Editar Reunión del Líder' : 'Registrar Nueva Reunión'}
              </h3>
              <p className="text-xs text-slate-400">
                Líder: <span className="font-semibold text-slate-200">{leader.fullName}</span> (C.C. {leader.cedula})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
          
          {/* Place */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Lugar de la Reunión <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={place}
                onChange={e => setPlace(e.target.value)}
                placeholder="Ej. Sede Comunal, Cancha Polideportiva o Casa de Familia"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                  errors.place ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                } focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900`}
              />
            </div>
            {errors.place && (
              <p className="text-rose-600 text-xs mt-1 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.place}
              </p>
            )}
          </div>

          {/* Barrio */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Barrio donde se realizó <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <select
                value={barrioId}
                onChange={e => setBarrioId(e.target.value)}
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                  errors.barrioId ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                } focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 bg-white`}
              >
                <option value="">-- Seleccionar barrio --</option>
                {activeBarrios.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} {b.comuna ? `(${b.comuna})` : ''}
                  </option>
                ))}
              </select>
            </div>
            {errors.barrioId && (
              <p className="text-rose-600 text-xs mt-1 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.barrioId}
              </p>
            )}
          </div>

          {/* Date & Time */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Fecha y Hora de la Reunión
            </label>
            <div className="relative">
              <CalendarDays className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="datetime-local"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 bg-white"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Observaciones de la Reunión
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="Temas tratados, compromisos adquiridos, impresiones del evento..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2.5 rounded-xl shadow-md shadow-indigo-600/30 transition"
            >
              <Save className="w-4 h-4" />
              <span>{meetingToEdit ? 'Guardar Cambios' : 'Registrar Reunión'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
