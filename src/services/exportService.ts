import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Leader, Meeting, Attendee, Barrio, User } from '../types';

export interface ReportFilterOptions {
  type: 'LIDER' | 'BARRIO' | 'DIGITADOR' | 'TODOS';
  leaderId?: string;
  barrioId?: string;
  digitadorId?: string;
}

export interface ReportRow {
  liderName: string;
  liderCedula: string;
  liderPhone: string;
  liderBarrio: string;
  liderDigitador: string;
  reunionLugar: string;
  reunionBarrio: string;
  reunionFecha: string;
  asistenteName: string;
  asistenteCedula: string;
  asistentePhone: string;
  asistenteBarrio: string;
}

// Generate compiled tabular dataset based on filters
export function compileReportData(
  leaders: Leader[],
  meetings: Meeting[],
  attendees: Attendee[],
  barrios: Barrio[],
  users: User[],
  filters: ReportFilterOptions
): {
  rows: ReportRow[];
  summary: {
    totalLideres: number;
    totalReuniones: number;
    totalAsistentes: number;
    title: string;
  };
} {
  const barrioMap = new Map<string, string>(barrios.map(b => [b.id, b.name]));
  const userMap = new Map<string, string>(users.map(u => [u.id, u.fullName || u.username]));

  let filteredLeaders = [...leaders];
  let filteredMeetings = [...meetings];
  let filteredAttendees = [...attendees];

  let title = 'Reporte General de Digitación';

  if (filters.type === 'LIDER' && filters.leaderId) {
    const leader = leaders.find(l => l.id === filters.leaderId);
    if (leader) {
      filteredLeaders = [leader];
      filteredMeetings = meetings.filter(m => m.liderId === leader.id);
      const meetingIds = new Set(filteredMeetings.map(m => m.id));
      filteredAttendees = attendees.filter(a => meetingIds.has(a.reunionId));
      title = `Reporte del Líder: ${leader.fullName} (C.C. ${leader.cedula})`;
    }
  } else if (filters.type === 'BARRIO' && filters.barrioId) {
    const barrioName = barrioMap.get(filters.barrioId) || 'Barrio Seleccionado';
    filteredLeaders = leaders.filter(l => l.barrioId === filters.barrioId);
    filteredMeetings = meetings.filter(m => m.barrioId === filters.barrioId);
    const meetingIds = new Set(filteredMeetings.map(m => m.id));
    filteredAttendees = attendees.filter(a => a.barrioId === filters.barrioId || meetingIds.has(a.reunionId));
    title = `Reporte por Barrio: ${barrioName}`;
  } else if (filters.type === 'DIGITADOR' && filters.digitadorId) {
    const digitadorName = userMap.get(filters.digitadorId) || 'Digitador Seleccionado';
    filteredLeaders = leaders.filter(l => l.createdById === filters.digitadorId);
    filteredMeetings = meetings.filter(m => m.createdById === filters.digitadorId);
    filteredAttendees = attendees.filter(a => a.createdById === filters.digitadorId);
    title = `Reporte por Digitador: ${digitadorName}`;
  }

  const rows: ReportRow[] = [];

  // Build granular rows connecting Leader -> Meeting -> Attendee
  filteredLeaders.forEach(leader => {
    const leaderMeetings = filteredMeetings.filter(m => m.liderId === leader.id);

    if (leaderMeetings.length === 0) {
      // Leader with no meetings registered yet
      rows.push({
        liderName: leader.fullName,
        liderCedula: leader.cedula,
        liderPhone: leader.phone,
        liderBarrio: barrioMap.get(leader.barrioId) || leader.barrioName || 'N/A',
        liderDigitador: leader.createdByName || userMap.get(leader.createdById) || 'N/A',
        reunionLugar: 'Sin reuniones',
        reunionBarrio: '-',
        reunionFecha: '-',
        asistenteName: 'Sin asistentes',
        asistenteCedula: '-',
        asistentePhone: '-',
        asistenteBarrio: '-'
      });
    } else {
      leaderMeetings.forEach(meeting => {
        const meetingAttendees = filteredAttendees.filter(a => a.reunionId === meeting.id);

        if (meetingAttendees.length === 0) {
          rows.push({
            liderName: leader.fullName,
            liderCedula: leader.cedula,
            liderPhone: leader.phone,
            liderBarrio: barrioMap.get(leader.barrioId) || leader.barrioName || 'N/A',
            liderDigitador: leader.createdByName || userMap.get(leader.createdById) || 'N/A',
            reunionLugar: meeting.place,
            reunionBarrio: barrioMap.get(meeting.barrioId) || meeting.barrioName || 'N/A',
            reunionFecha: meeting.date ? new Date(meeting.date).toLocaleString('es-CO') : '-',
            asistenteName: 'Sin asistentes registrados',
            asistenteCedula: '-',
            asistentePhone: '-',
            asistenteBarrio: '-'
          });
        } else {
          meetingAttendees.forEach(att => {
            rows.push({
              liderName: leader.fullName,
              liderCedula: leader.cedula,
              liderPhone: leader.phone,
              liderBarrio: barrioMap.get(leader.barrioId) || leader.barrioName || 'N/A',
              liderDigitador: leader.createdByName || userMap.get(leader.createdById) || 'N/A',
              reunionLugar: meeting.place,
              reunionBarrio: barrioMap.get(meeting.barrioId) || meeting.barrioName || 'N/A',
              reunionFecha: meeting.date ? new Date(meeting.date).toLocaleString('es-CO') : '-',
              asistenteName: att.fullName,
              asistenteCedula: att.cedula,
              asistentePhone: att.phone,
              asistenteBarrio: barrioMap.get(att.barrioId) || att.barrioName || 'N/A'
            });
          });
        }
      });
    }
  });

  return {
    rows,
    summary: {
      totalLideres: filteredLeaders.length,
      totalReuniones: filteredMeetings.length,
      totalAsistentes: filteredAttendees.length,
      title
    }
  };
}

// Export Report to Excel (.xlsx)
export function exportToExcel(
  leaders: Leader[],
  meetings: Meeting[],
  attendees: Attendee[],
  barrios: Barrio[],
  users: User[],
  filters: ReportFilterOptions
) {
  const { rows, summary } = compileReportData(leaders, meetings, attendees, barrios, users, filters);

  const excelData = rows.map((r, index) => ({
    '#': index + 1,
    'Líder - Nombre': r.liderName,
    'Líder - Cédula': r.liderCedula,
    'Líder - Teléfono': r.liderPhone,
    'Líder - Barrio': r.liderBarrio,
    'Digitador': r.liderDigitador,
    'Reunión - Lugar': r.reunionLugar,
    'Reunión - Barrio': r.reunionBarrio,
    'Reunión - Fecha': r.reunionFecha,
    'Asistente - Nombre': r.asistenteName,
    'Asistente - Cédula': r.asistenteCedula,
    'Asistente - Celular': r.asistentePhone,
    'Asistente - Barrio': r.asistenteBarrio
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);

  // Set column widths for better Excel readability
  worksheet['!cols'] = [
    { wch: 5 },  // #
    { wch: 25 }, // Lider Name
    { wch: 14 }, // Lider Cedula
    { wch: 14 }, // Lider Phone
    { wch: 18 }, // Lider Barrio
    { wch: 20 }, // Digitador
    { wch: 22 }, // Reunion Lugar
    { wch: 18 }, // Reunion Barrio
    { wch: 20 }, // Reunion Fecha
    { wch: 25 }, // Asistente Name
    { wch: 14 }, // Asistente Cedula
    { wch: 14 }, // Asistente Phone
    { wch: 18 }  // Asistente Barrio
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte Digitación');

  const fileName = `Reporte_Lideres_${filters.type}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

// Export Report to PDF (.pdf)
export function exportToPDF(
  leaders: Leader[],
  meetings: Meeting[],
  attendees: Attendee[],
  barrios: Barrio[],
  users: User[],
  filters: ReportFilterOptions
) {
  const { rows, summary } = compileReportData(leaders, meetings, attendees, barrios, users, filters);

  // Create landscape PDF document
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Header Title
  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text('SISTEMA DE DIGITACIÓN DE LÍDERES', 14, 15);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(summary.title, 14, 22);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); // slate-500
  const dateStr = `Fecha de Generación: ${new Date().toLocaleString('es-CO')}`;
  doc.text(dateStr, 14, 27);

  // Summary Stat Pill Metrics
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  const statsText = `Total Líderes: ${summary.totalLideres}  |  Total Reuniones: ${summary.totalReuniones}  |  Total Asistentes: ${summary.totalAsistentes}`;
  doc.text(statsText, 14, 33);

  const tableHeaders = [
    [
      'Líder',
      'Cédula Líder',
      'Barrio Líder',
      'Digitador',
      'Lugar Reunión',
      'Fecha Reunión',
      'Asistente',
      'Cédula Asist.',
      'Cel. Asist.',
      'Barrio Asist.'
    ]
  ];

  const tableBody = rows.map(r => [
    r.liderName,
    r.liderCedula,
    r.liderBarrio,
    r.liderDigitador,
    r.reunionLugar,
    r.reunionFecha,
    r.asistenteName,
    r.asistenteCedula,
    r.asistentePhone,
    r.asistenteBarrio
  ]);

  autoTable(doc, {
    startY: 37,
    head: tableHeaders,
    body: tableBody,
    styles: {
      fontSize: 8,
      cellPadding: 2,
      overflow: 'linebreak'
    },
    headStyles: {
      fillColor: [15, 23, 42], // Slate 900 header
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252] // Slate 50
    },
    margin: { top: 37, left: 14, right: 14, bottom: 15 }
  });

  const fileName = `Reporte_Lideres_${filters.type}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(fileName);
}
