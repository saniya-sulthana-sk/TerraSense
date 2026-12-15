'use client';

import { useRef, useState } from 'react';
import { ArrowRight, BadgeCheck, FlaskConical, Sprout } from 'lucide-react';
import { useLocation, useSearch } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetAnalysisQueryKey,
  getGetDashboardQueryKey,
  getListAnalysesQueryKey,
  useCreateAnalysis,
  useListFields,
  useUploadImage,
} from '@/lib/api';
import ImageUpload from '@/components/analysis/ImageUpload';
import LabValues from '@/components/analysis/LabValues';
import ErrorState from '@/components/common/ErrorState';
import Loading from '@/components/common/Loading';
import PageHeader from '@/components/common/PageHeader';

const defaults = {
  nitrogen: '',
  phosphorus: '',
  potassium: '',
  ph: '',
  organic_matter: '',
  moisture: '',
  organic_carbon: '',
  electrical_conductivity: '',
  temperature: '25',
  humidity: '50',
  rainfall: '500',
  crop_type: 'Rice',
  crop_growth_stage: 'Vegetative',
  season: 'Kharif',
  irrigation_type: 'Irrigated',
  previous_crop: 'Rice',
  region: 'Guntur',
  fertilizer_used_last_season: '',
  yield_last_season: '',
};

const number = (value, fallback = 0) => (
  value === '' || value === null || value === undefined ? fallback : Number(value)
);

export default function Analyze() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const queryClient = useQueryClient();
  const fields = useListFields();
  const upload = useUploadImage();
  const analyze = useCreateAnalysis();
  const [fieldId, setFieldId] = useState(() => new URLSearchParams(search).get('field') || '');
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [values, setValues] = useState(defaults);
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submissionInProgress = useRef(false);
  const busy = upload.isPending || analyze.isPending;

  const handleFile = (selected) => {
    if (!selected) return;
    if (!selected.type.startsWith('image/')) {
      setNotice('Choose a JPG, PNG, or WEBP image.');
      return;
    }
    setFile(selected);
    setFileName(selected.name);
    setNotice('');
  };

  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submissionInProgress.current || busy) return;
    if (!fieldId) {
      setNotice('Choose a field before starting.');
      return;
    }
    if (!file) {
      setNotice('Add a soil image before starting.');
      return;
    }

    submissionInProgress.current = true;
    setSubmitting(true);
    setNotice('');
    let analysisSaved = false;
    let analysisId;
    try {
      const image = await upload.mutateAsync({ file, field_id: Number(fieldId) });
      const payload = {
        field_id: Number(fieldId),
        image_id: Number(image.id),
        organic_carbon: number(values.organic_carbon),
        electrical_conductivity: number(values.electrical_conductivity),
        temperature: number(values.temperature, 25),
        humidity: number(values.humidity, 50),
        rainfall: number(values.rainfall, 500),
        crop_type: values.crop_type || 'Rice',
        crop_growth_stage: values.crop_growth_stage || 'Vegetative',
        season: values.season || 'Kharif',
        irrigation_type: values.irrigation_type || 'Irrigated',
        previous_crop: values.previous_crop || 'Rice',
        region: values.region || 'Guntur',
        fertilizer_used_last_season: number(values.fertilizer_used_last_season),
        yield_last_season: number(values.yield_last_season),
      };
      ['nitrogen', 'phosphorus', 'potassium', 'ph', 'organic_matter', 'moisture'].forEach((key) => {
        if (values[key] !== '') payload[key] = number(values[key]);
      });

      const result = await analyze.mutateAsync(payload);
      analysisSaved = true;
      analysisId = result.id || result.analysis_id;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListAnalysesQueryKey() }),
        queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() }),
      ]);
      if (analysisId) {
        await queryClient.invalidateQueries({ queryKey: getGetAnalysisQueryKey(analysisId) });
        setLocation(`/analysis/${analysisId}`);
      } else {
        setLocation('/reports');
      }
    } catch (error) {
      if (analysisSaved) {
        setLocation(analysisId ? `/analysis/${analysisId}` : '/reports');
        return;
      }
      submissionInProgress.current = false;
      setSubmitting(false);
      setNotice(error?.response?.data?.detail || error.message || 'We could not complete the analysis.');
    }
  };

  return (
    <div className="page-wrap">
      <PageHeader
        eyebrow="Soil analysis"
        title="Read your soil in one clear journey."
        description="Choose a field, add one soil image, and include lab values if you have them."
      />
      <form className="analysis-flow" onSubmit={submit}>
        <section className="card analysis-step">
          <div className="step-heading">
            <span className="step-number">1</span>
            <div>
              <div className="eyebrow">ADD SOIL IMAGE</div>
              <h2>Choose the field and image</h2>
              <p>Take a clear photo or upload an existing image. Both options use the same soil analysis.</p>
            </div>
          </div>
          {fields.isLoading ? (
            <Loading label="Loading your fields..." />
          ) : fields.error ? (
            <ErrorState title="We couldn't load your fields." onRetry={fields.refetch} />
          ) : fields.data?.length ? (
            <div className="field-select-grid">
              {fields.data.map((field) => (
                <button
                  type="button"
                  className={`field-choice card ${String(fieldId) === String(field.id) ? 'selected' : ''}`}
                  key={field.id}
                  onClick={() => setFieldId(String(field.id))}
                >
                  <Sprout size={18} />
                  <span>
                    <strong>{field.name || `Field ${field.id}`}</strong>
                    <small>{field.acres ?? field.area_acres ?? '-'} acres</small>
                  </span>
                  {String(fieldId) === String(field.id) && <BadgeCheck size={18} />}
                </button>
              ))}
            </div>
          ) : (
            <ErrorState title="Add a field before analyzing soil." onRetry={() => setLocation('/fields')} />
          )}
          <ImageUpload
            file={file}
            fileName={fileName}
            onFile={handleFile}
            onClear={() => {
              setFile(null);
              setFileName('');
            }}
          />
        </section>
        {file && (
          <section className="card analysis-step">
            <div className="step-heading">
              <span className="step-number">2</span>
              <div>
                <div className="eyebrow">ADD LAB VALUES</div>
                <h2>Have soil test values?</h2>
                <p>Lab values are optional, but they can improve the assessment.</p>
              </div>
              <FlaskConical size={20} />
            </div>
            <LabValues values={values} onChange={updateValue} />
          </section>
        )}
        {file && (
          <section className="card analysis-step">
            <div className="step-heading">
              <span className="step-number">3</span>
              <div>
                <div className="eyebrow">REVIEW & ANALYZE</div>
                <h2>Everything is ready</h2>
                <p>We will combine the selected field, soil image, and any lab context.</p>
              </div>
            </div>
            <div className="review-list">
              <div>
                <span>Field</span>
                <strong>{fields.data?.find((field) => String(field.id) === String(fieldId))?.name || 'Choose a field'}</strong>
              </div>
              <div>
                <span>Image</span>
                <strong>{fileName} <BadgeCheck size={15} /></strong>
              </div>
              <div>
                <span>Lab values</span>
                <strong>{Object.values(values).some(Boolean) ? 'Added' : 'Not provided'}</strong>
              </div>
            </div>
            {notice && <div className="error-state" role="alert">{notice}</div>}
            <button className="btn btn-primary btn-wide" disabled={busy || submitting}>
              {busy || submitting ? 'Reading your soil...' : 'Analyze soil'}
              <ArrowRight size={16} />
            </button>
          </section>
        )}
        {!file && notice && <div className="error-state" role="alert">{notice}</div>}
      </form>
    </div>
  );
}
