import { IfxButton, IfxIcon } from '@infineon/infineon-design-system-react';
import type { ProcessedFile, ProcessError } from '../types';

interface Props {
  processed: ProcessedFile[];
  errors: ProcessError[];
  zipAvailable: boolean;
  zipUrl?: string;
}

export default function ResultsSection({ processed, errors, zipAvailable, zipUrl }: Props) {
  if (processed.length === 0 && errors.length === 0) return null;

  function downloadFile(item: ProcessedFile) {
    const a = document.createElement('a');
    a.href = item.downloadUrl;
    a.download = item.processed;
    a.click();
  }

  function downloadZip() {
    if (!zipUrl) return;
    const a = document.createElement('a');
    a.href = zipUrl;
    a.download = 'all_processed.zip';
    a.click();
  }

  return (
    <div className="section-card results-card">
      <h2 className="section-title">
        <IfxIcon icon="success-16" />
        Results
      </h2>

      {processed.length > 0 && (
        <>
          <div className="results-header">
            <span className="badge badge-success">{processed.length} file{processed.length !== 1 ? 's' : ''} processed</span>
            {zipAvailable && (
              <IfxButton variant="primary" onClick={downloadZip}>
                <IfxIcon icon="download-16" />
                Download All (ZIP)
              </IfxButton>
            )}
          </div>

          <div className="results-list">
            {processed.map((item) => (
              <div key={item.processed} className="result-item">
                <div className="result-names">
                  <span className="result-original">{item.original}</span>
                  <IfxIcon icon="arrow-right-16" />
                  <span className="result-processed">{item.processed}</span>
                </div>
                <IfxButton
                  variant="secondary"
                  size="s"
                  onClick={() => downloadFile(item)}
                >
                  <IfxIcon icon="download-16" />
                  Download
                </IfxButton>
              </div>
            ))}
          </div>
        </>
      )}

      {errors.length > 0 && (
        <div className="errors-section">
          <h3 className="errors-title">
            <IfxIcon icon="error-16" />
            Errors ({errors.length})
          </h3>
          <div className="errors-list">
            {errors.map((err) => (
              <div key={err.filename} className="error-item">
                <span className="error-filename">{err.filename}</span>
                <span className="error-message">{err.error}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
