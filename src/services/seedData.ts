import { AppState } from '../types';

export const INITIAL_SEED_DATA: AppState = {
  users: [
    {
      id: 'usr-admin-1',
      username: 'admin',
      fullName: 'Carlos Eduardo Ramírez (Administrador)',
      role: 'ADMIN',
      active: true,
      createdAt: '2026-01-10T08:00:00Z',
      passwordHash: 'admin123', // Demo password
      lastLoginAt: '2026-07-23T14:30:00Z'
    },
    {
      id: 'usr-digitador-1',
      username: 'maria.digitadora',
      fullName: 'María Fernanda Gómez',
      role: 'DIGITADOR',
      active: true,
      createdAt: '2026-01-12T09:15:00Z',
      passwordHash: 'digitador123',
      lastLoginAt: '2026-07-23T12:00:00Z'
    },
    {
      id: 'usr-digitador-2',
      username: 'juan.digitador',
      fullName: 'Juan Camilo Pérez',
      role: 'DIGITADOR',
      active: true,
      createdAt: '2026-02-01T10:30:00Z',
      passwordHash: 'digitador123',
      lastLoginAt: '2026-07-22T16:45:00Z'
    },
    {
      id: 'usr-digitador-3',
      username: 'ana.digitadora',
      fullName: 'Ana Lucía Torres',
      role: 'DIGITADOR',
      active: false,
      createdAt: '2026-02-15T11:00:00Z',
      passwordHash: 'digitador123',
      lastLoginAt: '2026-05-10T11:20:00Z'
    }
  ],
  barrios: [
    { id: 'br-1', name: 'El Poblado', comuna: 'Comuna 14', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-2', name: 'La Laureles', comuna: 'Comuna 11', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-3', name: 'Belén', comuna: 'Comuna 16', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-4', name: 'Robledo', comuna: 'Comuna 7', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-5', name: 'Buenos Aires', comuna: 'Comuna 9', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-6', name: 'San Javier', comuna: 'Comuna 13', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-7', name: 'Aranjuez', comuna: 'Comuna 4', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-8', name: 'Manrique', comuna: 'Comuna 3', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-9', name: 'Castilla', comuna: 'Comuna 5', active: true, createdAt: '2026-01-01T00:00:00Z' },
    { id: 'br-10', name: 'Envigado Centro', comuna: 'Zona Sur', active: true, createdAt: '2026-01-01T00:00:00Z' }
  ],
  leaders: [
    {
      id: 'led-1',
      fullName: 'Jorge Eliecer Gaitán Restrepo',
      cedula: '1017123456',
      phone: '3001234567',
      address: 'Calle 50 #45-20',
      barrioId: 'br-3', // Belén
      barrioName: 'Belén',
      notes: 'Líder de la Junta de Acción Comunal sector Malvinas. Gran capacidad de convocatoria.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-03-01T10:00:00Z',
      updatedAt: '2026-03-01T10:00:00Z'
    },
    {
      id: 'led-2',
      fullName: 'Gloria Inés Montoya Castro',
      cedula: '43567890',
      phone: '3119876543',
      address: 'Carrera 70 #32B-15',
      barrioId: 'br-2', // Laureles
      barrioName: 'La Laureles',
      notes: 'Coordinadora de grupos comunitarios de adultos mayores.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-03-10T14:30:00Z',
      updatedAt: '2026-03-10T14:30:00Z'
    },
    {
      id: 'led-3',
      fullName: 'Hernán Darío Ospina',
      cedula: '71234567',
      phone: '3205554321',
      address: 'Calle 80 #65-10',
      barrioId: 'br-4', // Robledo
      barrioName: 'Robledo',
      notes: 'Representante de comerciantes locales de la zona.',
      createdById: 'usr-digitador-2',
      createdByName: 'Juan Camilo Pérez',
      createdAt: '2026-04-05T09:15:00Z',
      updatedAt: '2026-04-05T09:15:00Z'
    }
  ],
  meetings: [
    {
      id: 'mtg-1',
      liderId: 'led-1',
      liderName: 'Jorge Eliecer Gaitán Restrepo',
      liderCedula: '1017123456',
      place: 'Sede Comunal Belén Rincón',
      barrioId: 'br-3',
      barrioName: 'Belén',
      date: '2026-06-15T17:00',
      notes: 'Reunión de presentación de propuestas de infraestructura comunitaria.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-06-15T18:00:00Z',
      updatedAt: '2026-06-15T18:00:00Z',
      attendeesCount: 3
    },
    {
      id: 'mtg-2',
      liderId: 'led-2',
      liderName: 'Gloria Inés Montoya Castro',
      liderCedula: '43567890',
      place: 'Auditorio Parque Laureles',
      barrioId: 'br-2',
      barrioName: 'La Laureles',
      date: '2026-07-02T15:30',
      notes: 'Encuentro con líderes de bienestar social.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-07-02T17:00:00Z',
      updatedAt: '2026-07-02T17:00:00Z',
      attendeesCount: 2
    },
    {
      id: 'mtg-3',
      liderId: 'led-3',
      liderName: 'Hernán Darío Ospina',
      liderCedula: '71234567',
      place: 'Cancha Polideportiva Robledo',
      barrioId: 'br-4',
      barrioName: 'Robledo',
      date: '2026-07-10T19:00',
      notes: 'Diálogo con jóvenes y deportistas del sector.',
      createdById: 'usr-digitador-2',
      createdByName: 'Juan Camilo Pérez',
      createdAt: '2026-07-10T20:30:00Z',
      updatedAt: '2026-07-10T20:30:00Z',
      attendeesCount: 2
    }
  ],
  attendees: [
    {
      id: 'att-1',
      reunionId: 'mtg-1',
      fullName: 'Sonia Beatriz Alzate',
      cedula: '32541987',
      phone: '3158889900',
      address: 'Calle 52 #43-12',
      barrioId: 'br-3',
      barrioName: 'Belén',
      notes: 'Comerciante interesada en temas de seguridad comunitaria.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-06-15T18:05:00Z'
    },
    {
      id: 'att-2',
      reunionId: 'mtg-1',
      fullName: 'Carlos Alberto Aristizábal',
      cedula: '98765432',
      phone: '3127776655',
      address: 'Carrera 76 #28-40',
      barrioId: 'br-3',
      barrioName: 'Belén',
      notes: 'Profesor de escuela local.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-06-15T18:10:00Z'
    },
    {
      id: 'att-3',
      reunionId: 'mtg-1',
      fullName: 'Adriana María Valencia',
      cedula: '1020304050',
      phone: '3014443322',
      address: 'Calle 48 #50-10',
      barrioId: 'br-3',
      barrioName: 'Belén',
      notes: 'Líder juvenil de deportes.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-06-15T18:12:00Z'
    },
    {
      id: 'att-4',
      reunionId: 'mtg-2',
      fullName: 'Esteban José Jaramillo',
      cedula: '1035987123',
      phone: '3162221100',
      address: 'Transversal 39B #73-05',
      barrioId: 'br-2',
      barrioName: 'La Laureles',
      notes: 'Asistió con su familia.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-07-02T17:15:00Z'
    },
    {
      id: 'att-5',
      reunionId: 'mtg-2',
      fullName: 'Claudia Patricia Henao',
      cedula: '42111222',
      phone: '3009998877',
      address: 'Circular 4 #71-50',
      barrioId: 'br-2',
      barrioName: 'La Laureles',
      notes: 'Pide información sobre actividades culturales.',
      createdById: 'usr-digitador-1',
      createdByName: 'María Fernanda Gómez',
      createdAt: '2026-07-02T17:20:00Z'
    },
    {
      id: 'att-6',
      reunionId: 'mtg-3',
      fullName: 'Mateo Botero López',
      cedula: '1018222333',
      phone: '3045556677',
      address: 'Calle 85 #68-14',
      barrioId: 'br-4',
      barrioName: 'Robledo',
      notes: 'Estudiante universitario.',
      createdById: 'usr-digitador-2',
      createdByName: 'Juan Camilo Pérez',
      createdAt: '2026-07-10T20:35:00Z'
    },
    {
      id: 'att-7',
      reunionId: 'mtg-3',
      fullName: 'Valeria Cárdenas Silva',
      cedula: '1022334455',
      phone: '3189990011',
      address: 'Carrera 82 #80-30',
      barrioId: 'br-4',
      barrioName: 'Robledo',
      notes: 'Voluntaria comunitaria.',
      createdById: 'usr-digitador-2',
      createdByName: 'Juan Camilo Pérez',
      createdAt: '2026-07-10T20:40:00Z'
    }
  ],
  auditLogs: [
    {
      id: 'aud-1',
      userId: 'usr-admin-1',
      username: 'admin',
      action: 'LOGIN',
      entity: 'SISTEMA',
      details: 'Inicio de sesión exitoso del Administrador.',
      timestamp: '2026-07-23T14:30:00Z'
    },
    {
      id: 'aud-2',
      userId: 'usr-digitador-1',
      username: 'maria.digitadora',
      action: 'CREAR',
      entity: 'REUNION',
      entityId: 'mtg-2',
      details: 'Registró la reunión "Auditorio Parque Laureles" con el líder Gloria Inés Montoya Castro.',
      timestamp: '2026-07-02T17:00:00Z'
    }
  ]
};
