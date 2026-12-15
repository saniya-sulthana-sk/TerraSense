'use client';

import { useEffect } from 'react';

const fields = [
  ['nitrogen', 'Nitrogen (N)', 'kg/ha'],
  ['phosphorus', 'Phosphorus (P)', 'kg/ha'],
  ['potassium', 'Potassium (K)', 'kg/ha'],
  ['ph', 'Soil pH', ''],
  ['organic_matter', 'Organic Matter', '%'],
  ['moisture', 'Moisture', '%'],
];

export default function LabValues({ values, onChange }) {
  useEffect(() => {
    fields.forEach(([key]) => {
      if (values[key] === '') onChange(key, key === 'ph' ? '6.5' : '0');
    });
  }, []);

  return (
    <div className="form-grid two">
      {fields.map(([key, label, unit]) => (
        <label className="field-label" key={key}>
          {label}
          <div className="input-with-unit">
            <input
              className="input"
              type="number"
              step="0.1"
              min="0"
              value={values[key]}
              onChange={(event) => onChange(key, event.target.value)}
              placeholder="Optional"
            />
            {unit && <span>{unit}</span>}
          </div>
        </label>
      ))}
    </div>
  );
}
