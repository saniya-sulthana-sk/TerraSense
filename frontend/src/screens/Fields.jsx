'use client';

import { useState } from 'react';
import { ArrowRight, Pencil, Plus, Sprout, Trash2, X } from 'lucide-react';
import { Link } from 'wouter';
import { useCreateField, useDeleteField, useListAnalyses, useListFields, useUpdateField } from '@/lib/api';
import PageHeader from '@/components/common/PageHeader';
import Loading from '@/components/common/Loading';
import ErrorState from '@/components/common/ErrorState';
import EmptyState from '@/components/common/EmptyState';

export default function Fields() {
  const fields = useListFields();
  const analyses = useListAnalyses();
  const create = useCreateField();
  const updateField = useUpdateField();
  const deleteField = useDeleteField();
  const [open, setOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', acres: '', crop: '', location: '' });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const analysisCount = (fieldId) => (analyses.data || []).filter((analysis) => String(analysis.field_id ?? analysis.fieldId) === String(fieldId)).length;
  const startCreate = () => {
    setEditingField(null);
    setNotice('');
    setForm({ name: '', acres: '', crop: '', location: '' });
    setOpen(true);
  };
  const startEdit = (field) => {
    setEditingField(field);
    setNotice('');
    setForm({ name: field.name || '', acres: field.area_acres ?? field.acres ?? '', crop: field.crop || '', location: field.location || '' });
    setOpen(true);
  };
  const closeForm = () => {
    setOpen(false);
    setEditingField(null);
    setNotice('');
  };
  const submit = (event) => {
    event.preventDefault();
    if (!form.name || !form.acres) return setNotice('Add a field name and area to continue.');
    const data = { name: form.name, area_acres: Number(form.acres), crop: form.crop || null, location: form.location || null };
    const mutation = editingField ? updateField : create;
    const payload = editingField ? { id: editingField.id, data } : { data };
    mutation.mutate(payload, { onSuccess: closeForm, onError: () => setNotice(`Could not ${editingField ? 'update' : 'add'} this field. Please try again.`) });
  };
  const remove = (field) => {
    if (!window.confirm(`Delete ${field.name || `Field ${field.id}`}? Its soil records and images will also be removed.`)) return;
    deleteField.mutate(field.id, { onError: () => setNotice('Could not delete this field. Please try again.') });
  };

  return <div className="page-wrap">
    <PageHeader eyebrow="Farm organization" title="My fields" description="Keep each field separate so soil advice stays specific." action={<button className="btn btn-primary" type="button" onClick={open ? closeForm : startCreate}><Plus size={16} /> Add field</button>} />
    {open && <form className="card form-card compact-form" onSubmit={submit}><div className="section-head"><h2>{editingField ? 'Edit field' : 'New field'}</h2><button className="icon-btn" type="button" onClick={closeForm} aria-label="Close field form"><X size={16} /></button></div><div className="form-grid two">{[['name', 'Field name'], ['acres', 'Area in acres'], ['crop', 'Current crop'], ['location', 'Location']].map(([key, label]) => <label className="field-label" key={key}>{label}<input className="input" type={key === 'acres' ? 'number' : 'text'} value={form[key]} onChange={(event) => update(key, event.target.value)} required={['name', 'acres'].includes(key)} /></label>)}</div>{notice && <div className="error-state">{notice}</div>}<button className="btn btn-primary" disabled={create.isPending || updateField.isPending}>{create.isPending || updateField.isPending ? 'Saving...' : editingField ? 'Update field' : 'Save field'}</button></form>}
    {fields.isLoading ? <Loading label="Loading your fields..." /> : fields.error ? <ErrorState title="We couldn't load your fields." onRetry={fields.refetch} /> : fields.data?.length ? <div className="list-stack">{fields.data.map((field) => { const count = analysisCount(field.id); return <article className="card field-row" key={field.id}><div className="row-symbol"><Sprout size={18} /></div><div className="row-main"><strong>{field.name || `Field ${field.id}`}</strong><span>{field.acres ?? field.area_acres ?? '-'} acres{field.crop ? ` · ${field.crop}` : ''}{field.location ? ` · ${field.location}` : ''}</span><small>{analyses.isLoading ? 'Loading analyses...' : count ? `${count} ${count === 1 ? 'analysis' : 'analyses'} completed` : 'No analyses yet'}</small></div><div className="field-actions"><button className="icon-btn" type="button" onClick={() => startEdit(field)} aria-label={`Edit ${field.name || 'field'}`}><Pencil size={15} /></button><button className="icon-btn danger-icon" type="button" onClick={() => remove(field)} disabled={deleteField.isPending} aria-label={`Delete ${field.name || 'field'}`}><Trash2 size={15} /></button><Link href={`/analyze?field=${field.id}`} className="text-link">Check soil <ArrowRight size={13} /></Link></div></article>; })}</div> : <EmptyState icon={Sprout} title="Add your first field" description="A field keeps every soil result and recommendation in context." action="Add field" onAction={startCreate} />}
  </div>;
}
