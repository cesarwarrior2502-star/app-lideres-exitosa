import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Leader } from '../../types';
import { validateLeaderForm, logAuditAction } from '../../services/storage';
import { X, User, CreditCard, Phone, MapPin, Building, FileText, AlertCircle, Save } from 'lucide-react';

interface LeaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  leaderToEdit?: Leader | null;
}

export const LeaderModal: React.FC<LeaderModalProps> = ({
  isOpen,
  onClose,
  leaderToEdit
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
    if (leaderToEdit) {
      setFullName(leaderToEdit.fullName);
      setCedula(leaderToEdit.cedula);
      setPhone(leaderToEdit.phone);
      setAddress(leaderToEdit.address);
      setBarrioId(leaderToEdit.barrioId);
      setNotes(leaderToEdit.notes || '');
    } else {
      setFullName('');
      setCedula('');
      setPhone('');
      setAddress('');
      setBarrioId(activeBarrios[0]?.id || '');
      setNotes('');
    }
    setErrors({});
  }, [leaderToEdit, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formData = { fullName, cedula, phone, address, barrioId };
    const validation = validateLeaderForm(formData, leaderToEdit?.id);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const selectedBarrio = appState.barrios.find(b => b.id === barrioId);
    const barrioName = selectedBarrio?.name || '';

    if (leaderToEdit) {
      // Edit existing Leader
      const updatedLeader: Leader = {
        ...leaderToEdit,
        fullName: fullName.trim(),
        cedula: cedula.trim(),
        phone: phone.trim(),
        address: address.trim(),
        barrioId,
        barrioName,
        notes: notes.trim(),
        updatedAt: new Date().toISOString()
      };

      const updatedLeaders = appState.leaders.map(l =>
        l.id === leaderToEdit.id ? updatedLeader : l
      );

      updateAppState({ ...appState, leaders: updatedLeaders });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'EDITAR',
        'LIDER',
        `Modificó la información del líder ${updatedLeader.fullName} (C.C. ${updatedLeader.cedula}).`,
        updatedLeader.id
      );
    } else {
      // Create new Leader
      const newLeader: Leader = {
        id: `led-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        fullName: fullName.trim(),
        cedula: cedula.trim(),
        phone: phone.trim(),
        address: address.trim(),
        barrioId,
        barrioName,
        notes: notes.trim(),
        createdById: currentUser.id,
        createdByName: currentUser.fullName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedLeaders = [newLeader, ...appState.leaders];
      updateAppState({ ...appState, leaders: updatedLeaders });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'CREAR',
        'LIDER',
        `Registró un nuevo líder: ${newLeader.fullName} (C.C. ${newLeader.cedula}).`,
        newLeader.id
      );
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-base">
              {leaderToEdit ? 'Editar Información del Líder' : 'Registrar Nuevo Líder'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
          
          {/* Full Name */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Nombre Completo del Líder <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Ej. Jorge Eliecer Gaitán Restrepo"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                  errors.fullName ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                } focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900`}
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
                  placeholder="Ej. 1017123456"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                    errors.cedula ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                  } focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900 font-mono`}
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
                  placeholder="Ej. 3001234567"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                    errors.phone ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                  } focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900 font-mono`}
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
                  placeholder="Ej. Calle 50 #45-20"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                    errors.address ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                  } focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900`}
                />
              </div>
              {errors.address && (
                <p className="text-rose-600 text-xs mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.address}
                </p>
              )}
            </div>

            {/* Barrio Dropdown */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Barrio <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  value={barrioId}
                  onChange={e => setBarrioId(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                    errors.barrioId ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
                  } focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900 bg-white`}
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

          {/* Notes / Observaciones */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Observaciones del Líder (Opcional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                placeholder="Detalles sobre el alcance comunitario, sector de influencia o notas de interés..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900"
              />
            </div>
          </div>

          {/* Form Actions Footer */}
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
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-2.5 rounded-xl shadow-md shadow-blue-600/30 transition"
            >
              <Save className="w-4 h-4" />
              <span>{leaderToEdit ? 'Guardar Cambios' : 'Registrar Líder'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
