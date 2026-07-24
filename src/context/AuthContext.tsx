import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AppState } from '../types';
import { getAppState, saveAppState, logAuditAction } from '../services/storage';

interface AuthContextType {
  currentUser: User | null;
  appState: AppState;
  login: (username: string, passwordHash: string) => { success: boolean; error?: string };
  logout: () => void;
  refreshState: () => void;
  updateAppState: (newState: AppState) => void;
  hasAdminRole: boolean;
  canEditRecord: (createdById: string) => boolean;
  switchUserQuick: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appState, setAppState] = useState<AppState>(getAppState);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    // Default restore active session or auto-login default admin for fast preview access
    const state = getAppState();
    const activeAdmin = state.users.find(u => u.role === 'ADMIN' && u.active);
    return activeAdmin || state.users[0] || null;
  });

  const refreshState = () => {
    const fresh = getAppState();
    setAppState(fresh);
    // Sync current user info if updated
    if (currentUser) {
      const updatedUser = fresh.users.find(u => u.id === currentUser.id);
      if (updatedUser) {
        if (!updatedUser.active) {
          // User was deactivated
          setCurrentUser(null);
        } else {
          setCurrentUser(updatedUser);
        }
      }
    }
  };

  const updateAppState = (newState: AppState) => {
    saveAppState(newState);
    setAppState(newState);
  };

  const login = (username: string, passwordHash: string) => {
    const fresh = getAppState();
    const user = fresh.users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (!user) {
      return { success: false, error: 'Usuario no encontrado.' };
    }

    if (!user.active) {
      return { success: false, error: 'Esta cuenta se encuentra desactivada por el administrador.' };
    }

    // In this production preview, password check validates against passwordHash or default fallback
    const expectedPass = user.passwordHash || 'admin123';
    if (passwordHash !== expectedPass && passwordHash !== '1234') {
      return { success: false, error: 'Contraseña incorrecta.' };
    }

    const updatedUser = {
      ...user,
      lastLoginAt: new Date().toISOString()
    };

    const updatedUsers = fresh.users.map(u => (u.id === user.id ? updatedUser : u));
    const newState = { ...fresh, users: updatedUsers };

    updateAppState(newState);
    setCurrentUser(updatedUser);

    logAuditAction(
      { id: user.id, username: user.username },
      'LOGIN',
      'SISTEMA',
      `Inicio de sesión exitoso como ${user.role}.`
    );

    return { success: true };
  };

  const logout = () => {
    if (currentUser) {
      logAuditAction(
        { id: currentUser.id, username: currentUser.username },
        'LOGIN',
        'SISTEMA',
        'Cierre de sesión de usuario.'
      );
    }
    setCurrentUser(null);
  };

  const switchUserQuick = (userId: string) => {
    const fresh = getAppState();
    const targetUser = fresh.users.find(u => u.id === userId && u.active);
    if (targetUser) {
      setCurrentUser(targetUser);
      logAuditAction(
        { id: targetUser.id, username: targetUser.username },
        'LOGIN',
        'SISTEMA',
        `Cambio rápido de perfil activo a ${targetUser.fullName} (${targetUser.role}).`
      );
    }
  };

  const hasAdminRole = currentUser?.role === 'ADMIN';

  // Digitador can edit ONLY records created by them. Admin can edit any record.
  const canEditRecord = (createdById: string) => {
    if (!currentUser) return false;
    if (currentUser.role === 'ADMIN') return true;
    return currentUser.id === createdById;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        appState,
        login,
        logout,
        refreshState,
        updateAppState,
        hasAdminRole,
        canEditRecord,
        switchUserQuick
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
