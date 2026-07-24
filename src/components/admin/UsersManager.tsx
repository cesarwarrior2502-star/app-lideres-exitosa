import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, UserRole } from '../../types';
import { validateUserForm, logAuditAction } from '../../services/storage';
import { 
  UserCog, 
  UserPlus, 
  Key, 
  Power, 
  Edit3, 
  Check, 
  X, 
  AlertCircle, 
  Shield, 
  UserCheck,
  Search,
  Lock
} from 'lucide-react';

export const UsersManager: React.FC = () => {
  const { currentUser, appState, updateAppState, hasAdminRole } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form fields
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('DIGITADOR');

  const [resetPassModalUser, setResetPassModalUser] = useState<User | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!currentUser || !hasAdminRole) {
    return (
      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl">
        <p className="font-bold">Acceso restringido</p>
        <p className="text-xs mt-1">Este módulo requiere permisos de Administrador.</p>
      </div>
    );
  }

  const handleOpenCreateModal = () => {
    setEditingUser(null);
    setUsername('');
    setFullName('');
    setPassword('');
    setRole('DIGITADOR');
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (u: User) => {
    setEditingUser(u);
    setUsername(u.username);
    setFullName(u.fullName);
    setPassword('');
    setRole(u.role);
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmitUser = (e: React.FormEvent) => {
    e.preventDefault();

    const isEdit = !!editingUser;
    const validation = validateUserForm({ username, fullName, password }, isEdit, editingUser?.id);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (isEdit && editingUser) {
      // Update User
      const updatedUser: User = {
        ...editingUser,
        username: username.trim(),
        fullName: fullName.trim(),
        role,
        ...(password ? { passwordHash: password.trim() } : {})
      };

      const updatedUsers = appState.users.map(u => (u.id === editingUser.id ? updatedUser : u));
      updateAppState({ ...appState, users: updatedUsers });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'EDITAR',
        'USUARIO',
        `Actualizó el usuario "${updatedUser.username}" (${updatedUser.fullName}).`,
        updatedUser.id
      );
    } else {
      // Create User
      const newUser: User = {
        id: `usr-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        username: username.trim(),
        fullName: fullName.trim(),
        role,
        active: true,
        createdAt: new Date().toISOString(),
        passwordHash: password.trim() || 'digitador123'
      };

      const updatedUsers = [...appState.users, newUser];
      updateAppState({ ...appState, users: updatedUsers });

      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'CREAR',
        'USUARIO',
        `Creó un nuevo usuario digitador "${newUser.username}" (${newUser.fullName}).`,
        newUser.id
      );
    }

    setIsModalOpen(false);
  };

  const handleToggleUserActive = (targetUser: User) => {
    if (targetUser.id === currentUser.id) {
      alert('No puede desactivar su propio usuario actualmente en sesión.');
      return;
    }

    const nextActive = !targetUser.active;
    const updatedUser = { ...targetUser, active: nextActive };
    const updatedUsers = appState.users.map(u => (u.id === targetUser.id ? updatedUser : u));

    updateAppState({ ...appState, users: updatedUsers });

    logAuditAction(
      { id: currentUser.id, username: currentUser.username },
      nextActive ? 'ACTIVAR' : 'DESACTIVAR',
      'USUARIO',
      `${nextActive ? 'Activó' : 'Desactivó'} la cuenta del usuario "${targetUser.username}".`,
      targetUser.id
    );
  };

  const handleConfirmResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPassModalUser || !newPasswordInput.trim()) return;

    const updatedUser = {
      ...resetPassModalUser,
      passwordHash: newPasswordInput.trim()
    };

    const updatedUsers = appState.users.map(u =>
      u.id === resetPassModalUser.id ? updatedUser : u
    );

    updateAppState({ ...appState, users: updatedUsers });

    logAuditAction(
      { id: currentUser.id, username: currentUser.username },
      'RESTABLECER_PASS',
      'USUARIO',
      `Restableció la contraseña del usuario "${resetPassModalUser.username}".`,
      resetPassModalUser.id
    );

    alert(`La contraseña del usuario ${resetPassModalUser.username} ha sido actualizada exitosamente.`);
    setResetPassModalUser(null);
    setNewPasswordInput('');
  };

  const filteredUsers = appState.users.filter(u =>
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <UserCog className="w-6 h-6 text-amber-600" />
            Módulo Administrador: Gestión de Usuarios
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Creación, edición, activación/desactivación y restablecimiento de contraseñas para digitadores.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md shadow-amber-600/30 transition self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Crear Usuario Digitador</span>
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
            placeholder="Buscar usuario por nombre o username..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-50">
                <th className="py-3 px-3">Usuario</th>
                <th className="py-3 px-3">Nombre Completo</th>
                <th className="py-3 px-3">Rol</th>
                <th className="py-3 px-3 text-center">Estado</th>
                <th className="py-3 px-3 text-center">Líderes Digitados</th>
                <th className="py-3 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredUsers.map(u => {
                const leaderCount = appState.leaders.filter(l => l.createdById === u.id).length;

                return (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">@{u.username}</td>
                    <td className="py-3 px-3 font-semibold text-slate-900">{u.fullName}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          u.role === 'ADMIN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {u.role === 'ADMIN' ? <Shield className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          u.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-blue-600">{leaderCount}</td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        
                        {/* Edit User */}
                        <button
                          onClick={() => handleOpenEditModal(u)}
                          className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded border border-slate-200 transition"
                          title="Editar información de usuario"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Reset Password */}
                        <button
                          onClick={() => {
                            setResetPassModalUser(u);
                            setNewPasswordInput('');
                          }}
                          className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded border border-slate-200 transition"
                          title="Restablecer contraseña"
                        >
                          <Key className="w-3.5 h-3.5" />
                        </button>

                        {/* Toggle Active Status */}
                        {u.id !== currentUser.id && (
                          <button
                            onClick={() => handleToggleUserActive(u)}
                            className={`p-1.5 rounded border transition ${
                              u.active
                                ? 'text-rose-600 hover:bg-rose-50 border-rose-200'
                                : 'text-emerald-600 hover:bg-emerald-50 border-emerald-200'
                            }`}
                            title={u.active ? 'Desactivar usuario' : 'Activar usuario'}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                        )}

                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <UserCog className="w-5 h-5 text-amber-400" />
                {editingUser ? 'Editar Usuario' : 'Crear Usuario Digitador'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitUser} className="p-6 space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nombre de Usuario (Username) *</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="ej. carlos.digitador"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                />
                {errors.username && <p className="text-rose-600 text-xs mt-1">{errors.username}</p>}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="ej. Carlos Eduardo Ramírez"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
                {errors.fullName && <p className="text-rose-600 text-xs mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {editingUser ? 'Nueva Contraseña (dejar en blanco para no cambiar)' : 'Contraseña *'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
                {errors.password && <p className="text-rose-600 text-xs mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Rol del Sistema</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as UserRole)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="DIGITADOR">Digitador (Acceso Estándar)</option>
                  <option value="ADMIN">Administrador (Acceso Total)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-md"
                >
                  {editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetPassModalUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-amber-600 font-extrabold text-base">
              <Key className="w-5 h-5" />
              Restablecer Contraseña
            </div>
            <p className="text-xs text-slate-600">
              Usuario: <strong className="text-slate-900">{resetPassModalUser.fullName}</strong> (@{resetPassModalUser.username})
            </p>

            <form onSubmit={handleConfirmResetPassword} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nueva Contraseña:</label>
                <input
                  type="text"
                  value={newPasswordInput}
                  onChange={e => setNewPasswordInput(e.target.value)}
                  placeholder="Ingrese nueva clave..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetPassModalUser(null)}
                  className="px-3 py-2 rounded-lg border text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-600 text-white font-bold"
                >
                  Confirmar Clave
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
