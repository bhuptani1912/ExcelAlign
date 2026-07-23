import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import type { ProcessResult, TemplateUploadResult } from '../types';

export async function uploadTemplate(file: File): Promise<TemplateUploadResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<string[]>(firstSheet, { header: 1 });
  const headers = (rows[0] as string[]) ?? [];
  return { filename: file.name, columns: headers };
}

export async function processFiles(
  files: File[],
  mappings: Record<string, string>,
  removeExtraColumns: boolean,
  templateColumns: string[]
): Promise<ProcessResult> {
  const processed = [];
  const errors = [];
  const zipEntries: { name: string; data: ArrayBuffer }[] = [];

  for (const file of files) {
    if (!file.name.endsWith('.xlsx')) {
      errors.push({ filename: file.name, error: 'Not an .xlsx file, skipped.' });
      continue;
    }
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      let data = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);

      // Apply rename mappings
      data = data.map(row => {
        const newRow: Record<string, unknown> = {};
        for (const [key, val] of Object.entries(row)) {
          newRow[mappings[key] ?? key] = val;
        }
        return newRow;
      });

      // Reorder to template, add missing columns, optionally drop extras
      data = data.map(row => {
        const ordered: Record<string, unknown> = {};
        for (const col of templateColumns) {
          ordered[col] = row[col] ?? '';
        }
        if (!removeExtraColumns) {
          for (const key of Object.keys(row)) {
            if (!templateColumns.includes(key)) ordered[key] = row[key];
          }
        }
        return ordered;
      });

      const newWb = XLSX.utils.book_new();
      const newWs = XLSX.utils.json_to_sheet(data, { header: templateColumns });
      XLSX.utils.book_append_sheet(newWb, newWs, 'Sheet1');

      const outArray = XLSX.write(newWb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
      const blob = new Blob([outArray], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const outputFilename = file.name.replace(/\.xlsx$/i, '_processed.xlsx');
      const downloadUrl = URL.createObjectURL(blob);

      processed.push({ original: file.name, processed: outputFilename, downloadUrl });
      zipEntries.push({ name: outputFilename, data: outArray });
    } catch (e) {
      errors.push({ filename: file.name, error: String(e) });
    }
  }

  let zipUrl: string | undefined;
  if (processed.length > 0) {
    const zip = new JSZip();
    for (const entry of zipEntries) {
      zip.file(entry.name, entry.data);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    zipUrl = URL.createObjectURL(zipBlob);
  }

  return { processed, errors, zip_available: processed.length > 0, zipUrl };
}
