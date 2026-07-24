import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Attendee, Meeting } from '../../types';
import { validateAttendeeForm, logAuditAction } from '../../services/storage';
import { X, UserCheck, CreditCard, Phone, MapPin, Building, FileText, AlertCircle, Save } from 'lucide-react';

interface AttendeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  meeting: Meeting;
  attendeeToEdit?: Attendee | null;
}

export const AttendeeModal: React.FC<AttendeeModalProps> = ({
  isOpen,
  onClose,
  meeting,
  attendeeToEdit
}) => {
  const { currentUser, appState, updateAppState } = useAuth();

  const [fullName, setFullName] = useState('');
  const [cedula, setCedula] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [barrioId, setBarrioId] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const activeBarrios = appState.barrios.filter(b => b.active);

  useEffect(() => {
    if (attendeeToEdit) {
      setFullName(attendeeToEdit.fullName);
      setCedula(attendeeToEdit.cedula);
      setPhone(attendeeToEdit.phone);
      setAddress(attendeeToEdit.address);
      setBarrioId(attendeeToEdit.barrioId);
      setNotes(attendeeToEdit.notes || '');
    } else {
      setFullName('');
      setCedula('');
      setPhone('');
      setAddress('');
      setBarrioId(meeting.barrioId || activeBarrios[0]?.id || '');
      setNotes('');
    }
    setErrors({});
  }, [attendeeToEdit, meeting, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formData = { fullName, cedula, phone, address, barrioId };
    const validation = validateAttendeeForm(meeting.id, formData, attendeeToEdit?.id);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const selectedBarrio = appState.barrios.find(b => b.id === barrioId);
    const barrioName = selectedBarrio?.name || '';

    if (attendeeToEdit) {
      // Edit existing attendee
      const updatedAttendee: Attendee = {
        ...attendeeToEdit,
        fullName: fullName.trim(),
        cedula: cedula.trim(),
        phone: phone.trim(),
        address: address.trim(),
        barrioId,
        barrioName,
        notes: notes.trim()
      };

      const updatedAttendees = appState.attendees.map(a =>
        a.id === attendeeToEdit.id ? updatedAttendee : a
      );

      updateAppState({ ...appState, attendees: updatedAttendees });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'EDITAR',
        'ASISTENTE',
        `Editó los datos del asistente ${updatedAttendee.fullName} (C.C. ${updatedAttendee.cedula}) en la reunión "${meeting.place}".`,
        updatedAttendee.id
      );
    } else {
      // Create new attendee
      const newAttendee: Attendee = {
        id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        reunionId: meeting.id,
        fullName: fullName.trim(),
        cedula: cedula.trim(),
        phone: phone.trim(),
        address: address.trim(),
        barrioId,
        barrioName,
        notes: notes.trim(),
        createdById: currentUser.id,
        createdByName: currentUser.fullName,
        createdAt: new Date().toISOString()
      };

      const updatedAttendees = [newAttendee, ...appState.attendees];

      // Update attendee count on meeting
      const updatedMeetings = appState.meetings.map(m => {
        if (m.id === meeting.id) {
          return {
            ...m,
            attendeesCount: (m.attendeesCount || 0) + 1
          };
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
        'CREAR',
        'ASISTENTE',
        `Registró un nuevo asistente ${newAttendee.fullName} (C.C. ${newAttendee.cedula}) para la reunión "${meeting.place}".`,
        newAttendee.id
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
            <UserCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-base">
                {attendeeToEdit ? 'Editar Asistente' : 'Registrar Asistente a Reunión'}
              </h3>
              <p className="text-xs text-slate-400">
                Reunión: <span className="font-semibold text-slate-200">{meeting.place}</span>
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
          
          {/* Full Name */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Nombre Completo del Asistente <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Ej. Sonia Beatriz Alzate"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                  errors.fullName ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                } focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900`}
              />
            </div>
            {errors.fullName && (
              <p className="text-rose-600 text-xs mt-1 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Cedula & Phone Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Cedula */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Número de Cédula <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={cedula}
                  onChange={e => setCedula(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Ej. 32541987"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                    errors.cedula ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                  } focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900 font-mono`}
                />
              </div>
              {errors.cedula && (
                <p className="text-rose-600 text-xs mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.cedula}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Número de Celular <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Ej. 3158889900"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                    errors.phone ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                  } focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900 font-mono`}
                />
              </div>
              {errors.phone && (
                <p className="text-rose-600 text-xs mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.phone}
                </p>
              )}
            </div>

          </div>

          {/* Address & Barrio Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Address */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Dirección <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Ej. Calle 52 #43-12"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                    errors.address ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                  } focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900`}
                />
              </div>
              {errors.address && (
                <p className="text-rose-600 text-xs mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.address}
                </p>
              )}
            </div>

            {/* Barrio */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Barrio del Asistente <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  value={barrioId}
                  onChange={e => setBarrioId(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                    errors.barrioId ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                  } focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900 bg-white`}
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

          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Observaciones (Opcional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                placeholder="Intereses, profesión o notas adicionales del asistente..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900"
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
              className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl shadow-md shadow-emerald-600/30 transition"
            >
              <Save className="w-4 h-4" />
              <span>{attendeeToEdit ? 'Guardar Cambios' : 'Registrar Asistente'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
