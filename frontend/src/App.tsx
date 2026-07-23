import { useState } from 'react';
import { IfxButton, IfxSpinner, IfxNotification, IfxIcon, IfxSwitch } from '@infineon/infineon-design-system-react';
import TemplateUpload from './components/TemplateUpload';
import ColumnMappingSection from './components/ColumnMapping';
import FileUpload from './components/FileUpload';
import ResultsSection from './components/ResultsSection';
import { uploadTemplate, processFiles } from './services/api';
import type { ColumnMapping, ProcessedFile, ProcessError } from './types';
import './App.css';

export default function App() {
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [templateColumns, setTemplateColumns] = useState<string[]>([]);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [excelFiles, setExcelFiles] = useState<File[]>([]);
  const [removeExtra, setRemoveExtra] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [processed, setProcessed] = useState<ProcessedFile[]>([]);
  const [errors, setErrors] = useState<ProcessError[]>([]);
  const [zipAvailable, setZipAvailable] = useState(false);
  const [zipUrl, setZipUrl] = useState<string | undefined>(undefined);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  async function handleTemplateUpload(file: File) {
    setIsLoading(true);
    setNotification(null);
    try {
      const result = await uploadTemplate(file);
      setTemplateFile(file);
      setTemplateColumns(result.columns);
      showNotification('success', `Template loaded: ${result.columns.length} columns detected.`);
    } catch {
      showNotification('error', 'Failed to upload template. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleProcess() {
    if (!templateFile) {
      showNotification('error', 'Please upload a template file first.');
      return;
    }
    if (excelFiles.length === 0) {
      showNotification('error', 'Please add at least one Excel file to process.');
      return;
    }
    setIsLoading(true);
    setNotification(null);
    setProcessed([]);
    setErrors([]);
    setZipAvailable(false);
    setZipUrl(undefined);
    try {
      const mappingRecord: Record<string, string> = {};
      mappings.forEach((m) => {
        if (m.oldName.trim() && m.newName.trim()) {
          mappingRecord[m.oldName.trim()] = m.newName.trim();
        }
      });
      const result = await processFiles(excelFiles, mappingRecord, removeExtra, templateColumns);
      setProcessed(result.processed);
      setErrors(result.errors);
      setZipAvailable(result.zip_available);
      setZipUrl(result.zipUrl);
      if (result.processed.length > 0) {
        showNotification('success', `${result.processed.length} file(s) processed successfully.`);
      } else {
        showNotification('error', 'No files were processed. Check errors below.');
      }
    } catch {
      showNotification('error', 'Processing failed. Please check your files and try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function showNotification(type: 'success' | 'error', message: string) {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  }

  const canProcess = templateFile !== null && excelFiles.length > 0 && !isLoading;

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="header-inner">
          <div className="header-logo">
            <IfxIcon icon="document-excel-16" />
            <span className="header-title">ExcelAlign</span>
          </div>
          <p className="header-subtitle">Standardize Excel column names and order to match a template</p>
          <p className="header-description">
            Upload a template Excel file to define the target column structure, then upload one or more Excel files to align.
            ExcelAlign will rename columns, reorder them to match the template, fill in any missing columns, and let you download the results —
            all processed locally in your browser with no data leaving your device.
          </p>
        </div>
      </header>

      {notification && (
        <div className={`notification-bar notification-${notification.type}`}>
          <IfxNotification variant={notification.type === 'success' ? 'success' : 'error'}>
            {notification.message}
          </IfxNotification>
        </div>
      )}

      <main className="app-main">
        <TemplateUpload
          templateFile={templateFile}
          templateColumns={templateColumns}
          onUpload={handleTemplateUpload}
          isLoading={isLoading}
        />
        <ColumnMappingSection mappings={mappings} onChange={setMappings} />
        <FileUpload files={excelFiles} onChange={setExcelFiles} disabled={isLoading} />

        <div className="section-card options-card">
          <h2 className="section-title">
            <IfxIcon icon="settings-16" />
            Options
          </h2>
          <div className="option-row">
            <IfxSwitch
              checked={removeExtra}
              onIfxChange={(e: CustomEvent) => setRemoveExtra(e.detail)}
            >
              Remove columns not present in the template
            </IfxSwitch>
          </div>
        </div>

        <div className="process-section">
          {isLoading ? (
            <div className="spinner-wrapper">
              <IfxSpinner size="m" />
              <span>Processing files…</span>
            </div>
          ) : (
            <IfxButton variant="primary" size="l" disabled={!canProcess} onClick={handleProcess}>
              <IfxIcon icon="play-16" />
              Process Files
            </IfxButton>
          )}
          {!templateFile && <p className="process-hint">Upload a template file to get started.</p>}
          {templateFile && excelFiles.length === 0 && <p className="process-hint">Add Excel files to process.</p>}
        </div>

        <ResultsSection processed={processed} errors={errors} zipAvailable={zipAvailable} zipUrl={zipUrl} />
      </main>

      <footer className="app-footer">
        <span>ExcelAlign — powered by React + Infineon DDS</span>
      </footer>
    </div>
  );
}
