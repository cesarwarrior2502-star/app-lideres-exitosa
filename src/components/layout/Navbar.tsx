import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Shield, 
  UserCheck, 
  LogOut, 
  Database, 
  Sparkles, 
  ChevronDown,
  Building2,
  Lock,
  User as UserIcon
} from 'lucide-react';

interface NavbarProps {
  onOpenBackup: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBackup }) => {
  const { currentUser, logout, switchUserQuick, appState, hasAdminRole } = useAuth();
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  if (!currentUser) return null;

  const activeUsers = appState.users.filter(u => u.active);

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base sm:text-lg tracking-tight text-white flex items-center gap-2">
              Digitación de Líderes
              <span className="text-xs bg-blue-500/20 text-blue-300 font-medium px-2 py-0.5 rounded-full border border-blue-500/30">
                v1.0
              </span>
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              Sistema de Control Comunitario, Reuniones y Asistentes
            </p>
          </div>
        </div>

        {/* Action Controls & Active User Info */}
        <div className="flex items-center space-x-3">

          {/* Quick Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700/80 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition text-xs sm:text-sm"
              title="Cambiar usuario o rol de prueba"
            >
              {hasAdminRole ? (
                <Shield className="w-4 h-4 text-amber-400" />
              ) : (
                <UserCheck className="w-4 h-4 text-emerald-400" />
              )}
              <div className="text-left hidden md:block">
                <p className="font-semibold text-xs leading-none text-slate-100">{currentUser.fullName}</p>
                <span className="text-[10px] text-slate-400 uppercase font-medium">
                  {currentUser.role === 'ADMIN' ? 'Administrador' : 'Digitador'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            {showUserDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-2 z-50">
                <div className="px-3 py-2 border-b border-slate-700">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Cambiar Perfil Activo
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Seleccione un usuario activo para probar los permisos de Administrador o Digitador.
                  </p>
                </div>
                <div className="max-h-56 overflow-y-auto py-1">
                  {activeUsers.map(u => (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchUserQuick(u.id);
                        setShowUserDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-700/60 transition ${
                        u.id === currentUser.id ? 'bg-blue-600/20 text-blue-300 font-semibold border-l-2 border-blue-500' : 'text-slate-300'
                      }`}
                    >
                      <div className="truncate">
                        <p className="font-medium truncate">{u.fullName}</p>
                        <p className="text-[10px] text-slate-400">@{u.username}</p>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                          u.role === 'ADMIN' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {u.role}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Backup Button (Admin Only) */}
          {hasAdminRole && (
            <button
              onClick={onOpenBackup}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition text-xs sm:text-sm font-medium"
              title="Copias de Seguridad y Restauración"
            >
              <Database className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Copia de Seguridad</span>
            </button>
          )}

          {/* Logout Button */}
          <button
            onClick={logout}
            className="flex items-center space-x-1 bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 px-3 py-1.5 rounded-lg transition text-xs sm:text-sm font-medium"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>

      </div>
    </header>
  );
};
