import { AppState, User, Barrio, Leader, Meeting, Attendee, AuditLog, AuditAction, AuditEntity, ValidationResult } from '../types';
import { INITIAL_SEED_DATA } from './seedData';

const STORAGE_KEY = 'digitacion_lideres_app_v1';

// Helper to get state from localStorage or load seed data
export function getAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveAppState(INITIAL_SEED_DATA);
      return INITIAL_SEED_DATA;
    }
    const parsed = JSON.parse(raw) as AppState;
    // ensure all arrays exist
    return {
      users: parsed.users || [],
      barrios: parsed.barrios || [],
      leaders: parsed.leaders || [],
      meetings: parsed.meetings || [],
      attendees: parsed.attendees || [],
      auditLogs: parsed.auditLogs || []
    };
  } catch (err) {
    console.error('Error loading state from localStorage:', err);
    saveAppState(INITIAL_SEED_DATA);
    return INITIAL_SEED_DATA;
  }
}

// Helper to save state
export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Error saving state to localStorage:', err);
  }
}

// Audit Logger function
export function logAuditAction(
  user: { id: string; username: string },
  action: AuditAction,
  entity: AuditEntity,
  details: string,
  entityId?: string
): void {
  const state = getAppState();
  const newLog: AuditLog = {
    id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    userId: user.id,
    username: user.username,
    action,
    entity,
    entityId,
    details,
    timestamp: new Date().toISOString()
  };
  state.auditLogs = [newLog, ...state.auditLogs];
  saveAppState(state);
}

// Validation helpers
export function validatePhone(phone: string): boolean {
  // Strip spaces, hyphens, plus signs
  const clean = phone.replace(/[\s\-\+\(\)]/g, '');
  // Valid Colombian cell phone or landline: usually 10 digits starting with 3, or 7 to 10 digits
  return /^\d{7,10}$/.test(clean);
}

export function validateCedula(cedula: string): boolean {
  const clean = cedula.replace(/[\s\.\-]/g, '');
  return /^\d{5,12}$/.test(clean);
}

// Check username duplication
export function isUsernameTaken(username: string, excludeUserId?: string): boolean {
  const state = getAppState();
  const lower = username.trim().toLowerCase();
  return state.users.some(
    u => u.username.toLowerCase() === lower && u.id !== excludeUserId
  );
}

// Check Leader Cedula duplication
export function isLeaderCedulaTaken(cedula: string, excludeLeaderId?: string): boolean {
  const state = getAppState();
  const cleanCedula = cedula.replace(/[\s\.\-]/g, '');
  return state.leaders.some(
    l => l.cedula.replace(/[\s\.\-]/g, '') === cleanCedula && l.id !== excludeLeaderId
  );
}

// Check Attendee Cedula duplication within the SAME meeting
export function isAttendeeCedulaInMeetingTaken(
  reunionId: string,
  cedula: string,
  excludeAttendeeId?: string
): boolean {
  const state = getAppState();
  const cleanCedula = cedula.replace(/[\s\.\-]/g, '');
  return state.attendees.some(
    a =>
      a.reunionId === reunionId &&
      a.cedula.replace(/[\s\.\-]/g, '') === cleanCedula &&
      a.id !== excludeAttendeeId
  );
}

// Form Validation for Leader
export function validateLeaderForm(
  data: { fullName: string; cedula: string; phone: string; address: string; barrioId: string },
  currentId?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.fullName || !data.fullName.trim()) {
    errors.fullName = 'El nombre completo es obligatorio.';
  }

  if (!data.cedula || !data.cedula.trim()) {
    errors.cedula = 'El número de cédula es obligatorio.';
  } else if (!validateCedula(data.cedula)) {
    errors.cedula = 'Cédula no válida. Debe contener entre 5 y 12 números.';
  } else if (isLeaderCedulaTaken(data.cedula, currentId)) {
    errors.cedula = 'Ya existe un líder registrado con esta misma cédula.';
  }

  if (!data.phone || !data.phone.trim()) {
    errors.phone = 'El número de celular es obligatorio.';
  } else if (!validatePhone(data.phone)) {
    errors.phone = 'Número de celular inválido. Ingrese entre 7 y 10 dígitos (ej: 3001234567).';
  }

  if (!data.address || !data.address.trim()) {
    errors.address = 'La dirección es obligatoria.';
  }

  if (!data.barrioId) {
    errors.barrioId = 'Debe seleccionar un barrio de la lista.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// Form Validation for Meeting
export function validateMeetingForm(
  data: { place: string; barrioId: string; date?: string }
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.place || !data.place.trim()) {
    errors.place = 'El lugar de la reunión es obligatorio.';
  }

  if (!data.barrioId) {
    errors.barrioId = 'Debe seleccionar el barrio de la reunión.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// Form Validation for Attendee
export function validateAttendeeForm(
  reunionId: string,
  data: { fullName: string; cedula: string; phone: string; address: string; barrioId: string },
  currentId?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.fullName || !data.fullName.trim()) {
    errors.fullName = 'El nombre del asistente es obligatorio.';
  }

  if (!data.cedula || !data.cedula.trim()) {
    errors.cedula = 'La cédula del asistente es obligatoria.';
  } else if (!validateCedula(data.cedula)) {
    errors.cedula = 'Cédula no válida. Debe contener entre 5 y 12 números.';
  } else if (isAttendeeCedulaInMeetingTaken(reunionId, data.cedula, currentId)) {
    errors.cedula = 'Esta cédula ya está registrada como asistente en esta misma reunión.';
  }

  if (!data.phone || !data.phone.trim()) {
    errors.phone = 'El número de celular es obligatorio.';
  } else if (!validatePhone(data.phone)) {
    errors.phone = 'Número de celular inválido. Ingrese entre 7 y 10 dígitos.';
  }

  if (!data.address || !data.address.trim()) {
    errors.address = 'La dirección es obligatoria.';
  }

  if (!data.barrioId) {
    errors.barrioId = 'Debe seleccionar el barrio del asistente.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// Form Validation for User
export function validateUserForm(
  data: { username: string; fullName: string; password?: string },
  isEdit = false,
  currentUserId?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.username || !data.username.trim()) {
    errors.username = 'El nombre de usuario es obligatorio.';
  } else if (data.username.length < 3) {
    errors.username = 'El nombre de usuario debe tener al menos 3 caracteres.';
  } else if (isUsernameTaken(data.username, currentUserId)) {
    errors.username = 'Este nombre de usuario ya está registrado en el sistema.';
  }

  if (!data.fullName || !data.fullName.trim()) {
    errors.fullName = 'El nombre completo es obligatorio.';
  }

  if (!isEdit && (!data.password || data.password.length < 4)) {
    errors.password = 'La contraseña debe tener al menos 4 caracteres.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// Restore default seed data
export function restoreSeedData(currentUser: { id: string; username: string }): AppState {
  saveAppState(INITIAL_SEED_DATA);
  logAuditAction(currentUser, 'RESTABLECER_SEMILLA', 'SISTEMA', 'Restableció la base de datos a los datos de prueba predeterminados.');
  return INITIAL_SEED_DATA;
}

// Export raw JSON backup
export function getBackupJSON(): string {
  const state = getAppState();
  return JSON.stringify(state, null, 2);
}

// Import JSON backup
export function importBackupJSON(jsonStr: string, currentUser: { id: string; username: string }): boolean {
  try {
    const parsed = JSON.parse(jsonStr) as AppState;
    if (parsed.users && parsed.leaders && parsed.meetings && parsed.barrios) {
      saveAppState(parsed);
      logAuditAction(currentUser, 'BACKUP_IMPORT', 'SISTEMA', 'Importó exitosamente una copia de seguridad del sistema.');
      return true;
    }
    return false;
  } catch (err) {
    console.error('Error importing backup:', err);
    return false;
  }
}
