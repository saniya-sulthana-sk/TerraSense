'use client';

import { useState } from 'react';
import { ArrowRight, Download, FileText } from 'lucide-react';
import { Link } from 'wouter';
import { useListReports } from '@/lib/api';
import { generateSoilHealthReport } from '@/lib/reports';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import Loading from '@/components/common/Loading';
import ErrorState from '@/components/common/ErrorState';
import StatusBadge from '@/components/common/StatusBadge';
import { useLanguage } from '@/hooks/useLanguage';

export default function Reports() {
  const query = useListReports();
  const { language } = useLanguage();
  const [downloading, setDownloading] = useState(null);
  const [notice, setNotice] = useState('');
  const download = async (report) => {
    setDownloading(report.id); setNotice('');
    try {
      const response = await fetch(`/api/analysis/${report.id}`);
      if (!response.ok) throw new Error('Unable to load the complete report.');
      await generateSoilHealthReport(await response.json(), language);
    } catch (error) { setNotice(error.message || 'Could not create this PDF.'); }
    finally { setDownloading(null); }
  };
  if (query.isLoading) return <div className="page-wrap"><Loading label="Loading your reports..." /></div>;
  if (query.error) return <div className="page-wrap"><ErrorState title="We couldn't load your reports." onRetry={query.refetch} /></div>;
  const reports = query.data || [];
  return <div className="page-wrap">
    <PageHeader eyebrow="Your soil record" title="Reports" description="Saved assessments and recent analyses, together." action={<Link href="/analyze" className="btn btn-primary">New analysis <ArrowRight size={15} /></Link>} />
    {notice && <div className="error-state">{notice}</div>}
    {!reports.length ? <EmptyState icon={FileText} title="No saved reports yet." description="Analyze your soil to create your first report." href="/analyze" action="Analyze soil" /> : <section className="report-list"><div className="eyebrow">SAVED REPORTS & RECENT ANALYSES</div>{reports.map((report) => <article className="card report-row" key={report.id}><FileText size={20} /><div className="row-main"><strong>{report.fieldName || report.field_name || 'Field'}</strong><span>{report.soilType || report.soil_type || 'Soil'} · {new Date(report.date || report.sampled_at).toLocaleDateString()}</span></div><StatusBadge status={report.status || report.overall_status || 'Saved'} tone="good" /><button className="icon-btn" type="button" title="Download complete PDF" disabled={downloading === report.id} onClick={() => download(report)}><Download size={16} /></button><Link href={`/analysis/${report.id}`} className="text-link">View <ArrowRight size={13} /></Link></article>)}</section>}
  </div>;
}
