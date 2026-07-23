import { useRef } from 'react';
import { IfxButton, IfxIcon } from '@infineon/infineon-design-system-react';

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
  disabled: boolean;
}

export default function FileUpload({ files, onChange, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    const xlsx = selected.filter((f) => f.name.endsWith('.xlsx'));
    onChange([...files, ...xlsx]);
    e.target.value = '';
  }

  function removeFile(name: string) {
    onChange(files.filter((f) => f.name !== name));
  }

  return (
    <div className="section-card">
      <h2 className="section-title">
        <IfxIcon icon="upload-16" />
        Excel Files to Standardize
      </h2>
      <p className="section-desc">
        Upload one or more <code>.xlsx</code> files. Their columns will be standardized to match the template.
      </p>

      <div className="upload-row">
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          multiple
          style={{ display: 'none' }}
          onChange={handleChange}
        />
        <IfxButton
          variant="primary"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          Add Files (.xlsx)
        </IfxButton>

        {files.length > 0 && (
          <span className="file-count">{files.length} file{files.length !== 1 ? 's' : ''} selected</span>
        )}
      </div>

      {files.length > 0 && (
        <div className="file-list">
          {files.map((file) => (
            <div key={file.name} className="file-item">
              <IfxIcon icon="document-excel-16" />
              <span className="file-name">{file.name}</span>
              <span className="file-size">({(file.size / 1024).toFixed(1)} KB)</span>
              <button
                className="remove-file-btn"
                onClick={() => removeFile(file.name)}
                disabled={disabled}
                title="Remove file"
              >
                <IfxIcon icon="close-16" />
              </button>
            </div>
          ))}
        </div>
      )}

      {files.length === 0 && (
        <p className="empty-hint">No files added yet.</p>
      )}
    </div>
  );
}
