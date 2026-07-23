import { IfxButton, IfxTextField, IfxIcon } from '@infineon/infineon-design-system-react';
import type { ColumnMapping } from '../types';

interface Props {
  mappings: ColumnMapping[];
  onChange: (mappings: ColumnMapping[]) => void;
}

function generateId() {
  return Math.random().toString(36).slice(2);
}

export default function ColumnMappingSection({ mappings, onChange }: Props) {
  function addRow() {
    onChange([...mappings, { id: generateId(), oldName: '', newName: '' }]);
  }

  function removeRow(id: string) {
    onChange(mappings.filter((m) => m.id !== id));
  }

  function updateRow(id: string, field: 'oldName' | 'newName', value: string) {
    onChange(mappings.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  }

  return (
    <div className="section-card">
      <h2 className="section-title">
        <IfxIcon icon="edit-16" />
        Column Mappings
      </h2>
      <p className="section-desc">
        Define how old column names in your files should be renamed before standardization.
      </p>

      {mappings.length === 0 && (
        <p className="empty-hint">No mappings defined — columns already matching the template will be kept as-is.</p>
      )}

      <div className="mapping-list">
        {mappings.map((mapping) => (
          <div key={mapping.id} className="mapping-row">
            <div className="mapping-field">
              <IfxTextField
                label="Old Column Name"
                placeholder="e.g. Emp ID"
                value={mapping.oldName}
                onIfxInput={(e: CustomEvent) => updateRow(mapping.id, 'oldName', e.detail)}
              />
            </div>

            <span className="mapping-arrow">→</span>

            <div className="mapping-field">
              <IfxTextField
                label="New Column Name"
                placeholder="e.g. Employee ID"
                value={mapping.newName}
                onIfxInput={(e: CustomEvent) => updateRow(mapping.id, 'newName', e.detail)}
              />
            </div>

            <IfxButton
              variant="secondary"
              theme="danger"
              onClick={() => removeRow(mapping.id)}
              title="Remove mapping"
            >
              <IfxIcon icon="delete-forever-16" />
            </IfxButton>
          </div>
        ))}
      </div>

      <div className="mapping-actions">
        <IfxButton variant="secondary" onClick={addRow}>
          <IfxIcon icon="add-16" />
          Add Mapping
        </IfxButton>
      </div>
    </div>
  );
}
