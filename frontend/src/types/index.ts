export interface ColumnMapping {
  id: string;
  oldName: string;
  newName: string;
}

export interface ProcessedFile {
  original: string;
  processed: string;
  downloadUrl: string;
}

export interface ProcessError {
  filename: string;
  error: string;
}

export interface ProcessResult {
  processed: ProcessedFile[];
  errors: ProcessError[];
  zip_available: boolean;
  zipUrl?: string;
}

export interface TemplateUploadResult {
  filename: string;
  columns: string[];
}
