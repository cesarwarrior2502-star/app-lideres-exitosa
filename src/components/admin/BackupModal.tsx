import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getBackupJSON, importBackupJSON, restoreSeedData } from '../../services/storage';
import { Database, Download, Upload, RotateCcw, X, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, refreshState, hasAdminRole } = useAuth();

  const [importText, setImportText] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen || !currentUser || !hasAdminRole) return null;

  const handleDownloadBackup = () => {
    const jsonStr = getBackupJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Copia_Seguridad_Lideres_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);

    setStatusMessage({ type: 'success', text: 'Copia de seguridad descargada exitosamente en formato JSON.' });
  };

  const handleImportBackup = () => {
    if (!importText.trim()) {
      setStatusMessage({ type: 'error', text: 'Por favor pegue o cargue un archivo JSON válido.' });
      return;
    }

    const success = importBackupJSON(importText, currentUser);
    if (success) {
      refreshState();
      setStatusMessage({ type: 'success', text: '¡Copia de seguridad restaurada correctamente!' });
      setImportText('');
    } else {
      setStatusMessage({ type: 'error', text: 'Formato JSON inválido. Verifique la estructura de los datos.' });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      setImportText(content);
    };
    reader.readAsText(file);
  };

  const handleRestoreDefaults = () => {
    if (confirm('ADVERTENCIA: ¿Restablecer la base de datos a los datos de prueba iniciales? Se reemplazarán los registros actuales.')) {
      restoreSeedData(currentUser);
      refreshState();
      setStatusMessage({ type: 'success', text: 'Base de datos restaurada a los datos de prueba iniciales.' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-base">Copias de Seguridad de la Base de Datos</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 text-xs sm:text-sm">
          
          {statusMessage && (
            <div
              className={`p-3 rounded-xl flex items-center gap-2 font-medium ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Export Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <Download className="w-4 h-4 text-blue-600" />
              1. Exportar Copia de Seguridad Completa
            </h4>
            <p className="text-xs text-slate-500">
              Descargue una copia de respaldo completa de todos los líderes, reuniones, asistentes, usuarios, barrios y registros de auditoría.
            </p>
            <button
              onClick={handleDownloadBackup}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-lg transition shadow-xs text-xs"
            >
              Descargar Archivo JSON de Respaldo
            </button>
          </div>

          {/* Import Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-indigo-600" />
              2. Restaurar Copia de Seguridad desde Archivo
            </h4>
            <p className="text-xs text-slate-500">
              Seleccione un archivo de respaldo `.json` previamente generado para importar.
            </p>

            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />

            {importText && (
              <div className="space-y-2">
                <textarea
                  value={importText}
                  onChange={e => setImportText(e.target.value)}
                  rows={3}
                  className="w-full p-2 border border-slate-300 rounded-lg text-[10px] font-mono bg-white"
                />
                <button
                  onClick={handleImportBackup}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-lg transition text-xs"
                >
                  Confirmar e Importar Respaldo
                </button>
              </div>
            )}
          </div>

          {/* Restore Defaults */}
          <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-200 space-y-2">
            <h4 className="font-extrabold text-rose-900 flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4 text-rose-600" />
              3. Restablecer Datos de Prueba Predeterminados
            </h4>
            <p className="text-xs text-rose-700">
              Reinicia el sistema con la semilla de demostración con líderes, reuniones y usuarios de ejemplo.
            </p>
            <button
              onClick={handleRestoreDefaults}
              className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-lg transition text-xs"
            >
              Restablecer Datos de Demostración
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
