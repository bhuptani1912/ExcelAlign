import { useRef } from 'react';
import { IfxButton, IfxIcon } from '@infineon/infineon-design-system-react';

interface Props {
  templateFile: File | null;
  templateColumns: string[];
  onUpload: (file: File) => void;
  isLoading: boolean;
}

export default function TemplateUpload({ templateFile, templateColumns, onUpload, isLoading }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
    // reset so the same file can be re-selected if needed
    e.target.value = '';
  }

  return (
    <div className="section-card">
      <h2 className="section-title">
        <IfxIcon icon="document-excel-16" />
        Template File
      </h2>
      <p className="section-desc">
        Upload the Excel file whose column names and order will be used as the standard.
      </p>

      <div className="upload-row">
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          style={{ display: 'none' }}
          onChange={handleChange}
        />
        <IfxButton
          variant="primary"
          disabled={isLoading}
          onClick={() => inputRef.current?.click()}
        >
          {templateFile ? 'Replace Template' : 'Upload Template (.xlsx)'}
        </IfxButton>

        {templateFile && (
          <span className="badge badge-cyan">{templateFile.name}</span>
        )}
      </div>

      {templateColumns.length > 0 && (
        <div className="column-preview">
          <p className="column-preview-label">
            Detected columns ({templateColumns.length}):
          </p>
          <div className="column-tags">
            {templateColumns.map((col, i) => (
              <span key={i} className="badge badge-grey">{i + 1}. {col}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
