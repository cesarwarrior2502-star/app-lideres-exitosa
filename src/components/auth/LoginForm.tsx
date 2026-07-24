import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Building2, Lock, User, Shield, UserCheck, AlertCircle, Sparkles } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [errorMessage, setErrorMessage] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const res = login(username, password);
    if (!res.success && res.error) {
      setErrorMessage(res.error);
    }
  };

  const handleQuickDemoLogin = (userType: 'admin' | 'digitador') => {
    if (userType === 'admin') {
      setUsername('admin');
      setPassword('admin123');
      login('admin', 'admin123');
    } else {
      setUsername('maria.digitadora');
      setPassword('digitador123');
      login('maria.digitadora', 'digitador123');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4">
      
      {/* Container */}
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-8 space-y-6 text-white">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 mx-auto flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
            <Building2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white mt-3">
            Aplicación de Digitación de Líderes
          </h1>
          <p className="text-xs text-slate-400">
            Sistema de gestión de líderes comunitarios, reuniones y asistentes
          </p>
        </div>

        {/* Quick Demo Selector */}
        <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Ingreso Rápido de Prueba:
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('admin')}
              className="bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 p-2.5 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Administrador</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('digitador')}
              className="bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 p-2.5 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Digitador</span>
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs sm:text-sm">
          
          <div>
            <label className="block font-bold text-slate-300 mb-1">Nombre de Usuario</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Ingrese usuario..."
                className="w-full pl-9 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Contraseña</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Ingrese contraseña..."
                className="w-full pl-9 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl shadow-lg shadow-blue-600/30 transition text-sm"
          >
            Iniciar Sesión
          </button>

        </form>

        <p className="text-center text-[11px] text-slate-500">
          Control de Acceso Seguro por Roles (Administrador y Digitador)
        </p>

      </div>
    </div>
  );
};
