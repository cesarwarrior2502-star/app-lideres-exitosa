export type UserRole = 'ADMIN' | 'DIGITADOR';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  passwordHash?: string;
  lastLoginAt?: string;
}

export interface Barrio {
  id: string;
  name: string;
  comuna?: string;
  active: boolean;
  createdAt: string;
}

export interface Leader {
  id: string;
  fullName: string;
  cedula: string;
  phone: string;
  address: string;
  barrioId: string;
  barrioName?: string;
  notes?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Attendee {
  id: string;
  reunionId: string;
  fullName: string;
  cedula: string;
  phone: string;
  address: string;
  barrioId: string;
  barrioName?: string;
  notes?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
}

export interface Meeting {
  id: string;
  liderId: string;
  liderName?: string;
  liderCedula?: string;
  place: string;
  barrioId: string;
  barrioName?: string;
  date: string;
  notes?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  attendeesCount?: number;
}

export type AuditAction = 
  | 'CREAR' 
  | 'EDITAR' 
  | 'ELIMINAR' 
  | 'DESACTIVAR' 
  | 'ACTIVAR'
  | 'RESTABLECER_PASS' 
  | 'LOGIN' 
  | 'BACKUP_EXPORT' 
  | 'BACKUP_IMPORT'
  | 'RESTABLECER_SEMILLA';

export type AuditEntity = 
  | 'LIDER' 
  | 'REUNION' 
  | 'ASISTENTE' 
  | 'USUARIO' 
  | 'BARRIO' 
  | 'SISTEMA';

export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  action: AuditAction;
  entity: AuditEntity;
  entityId?: string;
  details: string;
  timestamp: string;
}

export interface AppState {
  users: User[];
  barrios: Barrio[];
  leaders: Leader[];
  meetings: Meeting[];
  attendees: Attendee[];
  auditLogs: AuditLog[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}
