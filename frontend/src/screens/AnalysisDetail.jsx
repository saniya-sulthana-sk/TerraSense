'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Bot, ChevronDown, Download, Droplets, Leaf, LineChart, Sprout, Wheat } from 'lucide-react';
import { Link } from 'wouter';
import { useGetAnalysis, useGetSoilTrend, useTTS, useTranslate } from '@/lib/api';
import { generateSoilHealthReport } from '@/lib/reports';
import { useLanguage } from '@/hooks/useLanguage';
import { getUiTranslation } from '@/lib/i18n';
import PageHeader from '@/components/common/PageHeader';
import MetricCard from '@/components/common/MetricCard';
import StatusBadge from '@/components/common/StatusBadge';
import Loading from '@/components/common/Loading';
import ErrorState from '@/components/common/ErrorState';

const languageNames = { en: 'English', hi: 'Hindi', kn: 'Kannada', te: 'Telugu' };
const reportCopy = {
  en: { field: 'Field', region: 'Region', date: 'Date', id: 'Analysis ID', predicted: 'Predicted soil type', model: 'Model confidence', hybrid: 'Hybrid score', gradcam: 'AI visual explanation · Grad-CAM', shap: 'Feature importance · SHAP', unavailable: 'Feature importance is unavailable for this assessment.', highlighted: 'Highlighted regions contributed more strongly to the soil-type classification.', cropsTitle: 'What could grow well', fertilizerTitle: 'What to apply', trendTitle: 'Soil health over time', trend: 'Trend', projection: '90d projection', noHistory: 'No historical assessments available yet.', explain: 'Why did the AI make this prediction?', unavailableGradcam: 'Grad-CAM is unavailable for this assessment.', shapNote: 'SHAP values show how each input influenced the model prediction relative to its baseline.', reviewed: 'Reviewed against soil conditions', explanation: 'The model classified this soil as {soil} with {confidence} confidence. The visual explanation shows image regions used by the soil classifier, while feature importance shows how field inputs influenced the assessment.', nutrientNames: ['Nitrogen (N)', 'Phosphorus (P)', 'Potassium (K)', 'pH', 'Organic matter', 'Moisture'], units: ['kg/ha', 'kg/ha', 'kg/ha', '', '%', '%'] },
  hi: { field: 'खेत', region: 'क्षेत्र', date: 'दिनांक', id: 'मूल्यांकन आईडी', predicted: 'अनुमानित मिट्टी का प्रकार', model: 'मॉडल विश्वास', hybrid: 'हाइब्रिड स्कोर', gradcam: 'AI दृश्य व्याख्या · ग्रेड-कैम', shap: 'विशेषता महत्व · SHAP', unavailable: 'इस मूल्यांकन के लिए विशेषता महत्व उपलब्ध नहीं है।', highlighted: 'उजागर क्षेत्र मिट्टी के वर्गीकरण में अधिक योगदान देते हैं।', cropsTitle: 'कौन सी फसल अच्छी उग सकती है', fertilizerTitle: 'क्या उपयोग करें', trendTitle: 'समय के साथ मृदा स्वास्थ्य', trend: 'रुझान', projection: '90 दिन का अनुमान', noHistory: 'ऐतिहासिक मूल्यांकन उपलब्ध नहीं हैं।', explain: 'AI ने यह अनुमान क्यों लगाया?', unavailableGradcam: 'इस मूल्यांकन के लिए ग्रेड-कैम उपलब्ध नहीं है।', shapNote: 'SHAP मान बताते हैं कि प्रत्येक इनपुट ने मॉडल के अनुमान को कैसे प्रभावित किया।', reviewed: 'मृदा स्थितियों के आधार पर समीक्षा की गई', explanation: 'मॉडल ने इस मिट्टी को {soil} माना और इसका विश्वास {confidence} है। दृश्य व्याख्या चित्र में उपयोग किए गए क्षेत्रों और विशेषता महत्व इनपुट के प्रभाव को दिखाता है।', nutrientNames: ['नाइट्रोजन (N)', 'फॉस्फोरस (P)', 'पोटैशियम (K)', 'pH', 'जैविक पदार्थ', 'नमी'], units: ['किग्रा/हेक्टेयर', 'किग्रा/हेक्टेयर', 'किग्रा/हेक्टेयर', '', '%', '%'] },
  kn: { field: 'ಹೊಲ', region: 'ಪ್ರದೇಶ', date: 'ದಿನಾಂಕ', id: 'ಮೌಲ್ಯಮಾಪನ ಐಡಿ', predicted: 'ಅಂದಾಜಿಸಿದ ಮಣ್ಣಿನ ವಿಧ', model: 'ಮಾದರಿ ವಿಶ್ವಾಸ', hybrid: 'ಹೈಬ್ರಿಡ್ ಸ್ಕೋರ್', gradcam: 'AI ದೃಶ್ಯ ವಿವರಣೆ · ಗ್ರೇಡ್-ಕ್ಯಾಮ್', shap: 'ವೈಶಿಷ್ಟ್ಯ ಪ್ರಾಮುಖ್ಯತೆ · SHAP', unavailable: 'ಈ ಮೌಲ್ಯಮಾಪನಕ್ಕೆ ವೈಶಿಷ್ಟ್ಯ ಪ್ರಾಮುಖ್ಯತೆ ಲಭ್ಯವಿಲ್ಲ.', highlighted: 'ಹೈಲೈಟ್ ಮಾಡಿದ ಪ್ರದೇಶಗಳು ಮಣ್ಣಿನ ವರ್ಗೀಕರಣಕ್ಕೆ ಹೆಚ್ಚು ಕೊಡುಗೆ ನೀಡಿವೆ.', cropsTitle: 'ಯಾವ ಬೆಳೆ ಚೆನ್ನಾಗಿ ಬೆಳೆಯಬಹುದು', fertilizerTitle: 'ಏನು ಬಳಸಬೇಕು', trendTitle: 'ಕಾಲಾನಂತರದ ಮಣ್ಣಿನ ಆರೋಗ್ಯ', trend: 'ಪ್ರವೃತ್ತಿ', projection: '90 ದಿನಗಳ ಅಂದಾಜು', noHistory: 'ಐತಿಹಾಸಿಕ ಮೌಲ್ಯಮಾಪನಗಳು ಲಭ್ಯವಿಲ್ಲ.', explain: 'AI ಈ ಊಹೆಯನ್ನು ಏಕೆ ಮಾಡಿತು?', unavailableGradcam: 'ಈ ಮೌಲ್ಯಮಾಪನಕ್ಕೆ ಗ್ರೇಡ್-ಕ್ಯಾಮ್ ಲಭ್ಯವಿಲ್ಲ.', shapNote: 'SHAP ಮೌಲ್ಯಗಳು ಪ್ರತಿ ಇನ್‌ಪುಟ್ ಮಾದರಿಯ ಊಹೆಯನ್ನು ಹೇಗೆ ಪ್ರಭಾವಿಸಿತು ಎಂಬುದನ್ನು ತೋರಿಸುತ್ತವೆ.', reviewed: 'ಮಣ್ಣಿನ ಪರಿಸ್ಥಿತಿಗಳ ಆಧಾರದ ಮೇಲೆ ಪರಿಶೀಲಿಸಲಾಗಿದೆ', explanation: 'ಮಾದರಿಯು ಈ ಮಣ್ಣನ್ನು {soil} ಎಂದು ವರ್ಗೀಕರಿಸಿದೆ ಮತ್ತು ವಿಶ್ವಾಸ {confidence}. ದೃಶ್ಯ ವಿವರಣೆ ಮತ್ತು ವೈಶಿಷ್ಟ್ಯ ಪ್ರಾಮುಖ್ಯತೆ ಮಾದರಿಯ ಪರಿಣಾಮವನ್ನು ತೋರಿಸುತ್ತವೆ.', nutrientNames: ['ಸಾರಜನಕ (N)', 'ರಂಜಕ (P)', 'ಪೊಟ್ಯಾಸಿಯಂ (K)', 'pH', 'ಸಾವಯವ ಪದಾರ್ಥ', 'ತೇವಾಂಶ'], units: ['ಕೆಜಿ/ಹೆಕ್ಟೇರ್', 'ಕೆಜಿ/ಹೆಕ್ಟೇರ್', 'ಕೆಜಿ/ಹೆಕ್ಟೇರ್', '', '%', '%'] },
  te: { field: 'పొలం', region: 'ప్రాంతం', date: 'తేదీ', id: 'మూల్యాంకన ID', predicted: 'అంచనా వేసిన నేల రకం', model: 'మోడల్ నమ్మకం', hybrid: 'హైబ్రిడ్ స్కోర్', gradcam: 'AI దృశ్య వివరణ · గ్రేడ్-క్యామ్', shap: 'లక్షణ ప్రాముఖ్యత · SHAP', unavailable: 'ఈ మూల్యాంకనానికి లక్షణ ప్రాముఖ్యత అందుబాటులో లేదు.', highlighted: 'హైలైట్ చేసిన ప్రాంతాలు నేల వర్గీకరణకు ఎక్కువగా సహకరించాయి.', cropsTitle: 'ఏ పంట బాగా పెరగవచ్చు', fertilizerTitle: 'ఏమి ఉపయోగించాలి', trendTitle: 'కాలక్రమంలో నేల ఆరోగ్యం', trend: 'ధోరణి', projection: '90 రోజుల అంచనా', noHistory: 'చారిత్రక మూల్యాంకనాలు అందుబాటులో లేవు.', explain: 'AI ఈ అంచనాను ఎందుకు చేసింది?', unavailableGradcam: 'ఈ మూల్యాంకనానికి గ్రేడ్-క్యామ్ అందుబాటులో లేదు.', shapNote: 'SHAP విలువలు ప్రతి ఇన్‌పుట్ మోడల్ అంచనాను ఎలా ప్రభావితం చేసిందో చూపుతాయి.', reviewed: 'నేల పరిస్థితుల ఆధారంగా సమీక్షించబడింది', explanation: 'మోడల్ ఈ నేలను {soil}గా వర్గీకరించింది; నమ్మకం {confidence}. దృశ్య వివరణ మరియు లక్షణ ప్రాముఖ్యత ప్రభావాన్ని చూపుతాయి.', nutrientNames: ['నైట్రోజన్ (N)', 'ఫాస్ఫరస్ (P)', 'పొటాషియం (K)', 'pH', 'సేంద్రీయ పదార్థం', 'తేమ'], units: ['కిలో/హెక్టారు', 'కిలో/హెక్టారు', 'కిలో/హెక్టారు', '', '%', '%'] },
};
const safe = (value, fallback = 'Not available') => {
  if (value === null || value === undefined || value === '' || value === 'undefined' || value === 'null') return fallback;
  if (typeof value === 'object') return Object.values(value).filter(Boolean).join(' · ') || fallback;
  return String(value);
};
const itemName = (item) => typeof item === 'string' ? item : item?.name || item?.crop || item?.fertilizer || item?.formulation || 'Recommendation';

function TrendChart({ history, emptyLabel }) {
  const chartId = useId().replace(/:/g, '');
  const values = (history || [])
    .map((item) => ({ ...item, score: Number(item.health_score) }))
    .filter((item) => Number.isFinite(item.score));

  if (!values.length) return <p className="muted-copy">{emptyLabel}</p>;

  const scoreMin = Math.min(...values.map((item) => item.score));
  const scoreMax = Math.max(...values.map((item) => item.score));
  const padding = Math.max((scoreMax - scoreMin) * 0.12, 8);
  const min = Math.max(0, scoreMin - padding);
  const max = Math.min(100, scoreMax + padding);
  const points = values.map((item, index) => {
    const x = values.length === 1 ? 320 : 36 + (index / (values.length - 1)) * 568;
    const y = 174 - ((item.score - min) / Math.max(max - min, 1)) * 142;
    return { ...item, x, y };
  });
  const linePath = points.map(({ x, y }, index) => `${index ? 'L' : 'M'} ${x} ${y}`).join(' ');
  const lineLength = Math.max(points.slice(1).reduce((length, point, index) => {
    const previous = points[index];
    return length + Math.hypot(point.x - previous.x, point.y - previous.y);
  }, 0), 1);
  const areaPath = points.length > 1
    ? `${linePath} L ${points[points.length - 1].x} 190 L ${points[0].x} 190 Z`
    : '';
  const firstDate = points[0].date;
  const lastDate = points[points.length - 1].date;

  return (
    <div className="trend-chart" role="img" aria-label="Historical soil health score trend">
      <svg className="trend-chart-svg" viewBox="0 0 640 220" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`trend-fill-${chartId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#648a59" stopOpacity=".32" />
            <stop offset="100%" stopColor="#648a59" stopOpacity=".015" />
          </linearGradient>
          <filter id={`trend-shadow-${chartId}`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#214b36" floodOpacity=".24" />
          </filter>
        </defs>
        {[32, 78, 124, 170].map((y) => (
          <line className="trend-gridline" key={y} x1="30" y1={y} x2="610" y2={y} />
        ))}
        <path className="trend-floor" d="M 30 190 H 610" />
        {areaPath && <path className="trend-area" d={areaPath} fill={`url(#trend-fill-${chartId})`} />}
        <path
          className="trend-line"
          d={linePath}
          style={{ strokeDasharray: lineLength, strokeDashoffset: lineLength }}
        />
        {points.map(({ x, y }, index) => (
          <g
            className="trend-point"
            key={`${values[index].date}-${index}`}
            style={{ '--point-delay': `${index * 220}ms` }}
          >
            <line className="trend-stem" x1={x} y1="188" x2={x} y2={y} />
            <circle className="trend-point-shadow" cx={x} cy={y} r="8" filter={`url(#trend-shadow-${chartId})`} />
            <circle className="trend-point-core" cx={x} cy={y} r="4" />
          </g>
        ))}
      </svg>
      <div className="trend-labels">
        <span>{new Date(firstDate).toLocaleDateString()}</span>
        <span>{new Date(lastDate).toLocaleDateString()}</span>
      </div>
    </div>
  );
}

export default function AnalysisDetail({ analysisId }) {
  const query = useGetAnalysis(analysisId);
  const tts = useTTS();
  const { language } = useLanguage();
  const [reportLanguage, setReportLanguage] = useState(language);
  const copy = reportCopy[reportLanguage] || reportCopy.en;
    const translate = useTranslate(); 
  const [translatedGuidance, setTranslatedGuidance] = useState('');
  const [technical, setTechnical] = useState(false);
  const result = query.data;
  const reportT = (key) => getUiTranslation(reportLanguage, `report.${key}`);
  const trendQuery = useGetSoilTrend(result?.field_id);
  const trend = trendQuery.data || result?.degradation_trend;
  const shapFeatures = result?.shap?.features || (result?.shap ? Object.entries(result.shap).map(([feature, shap_value]) => ({ feature, shap_value })) : []);
  const heatmap = result?.gradcam?.heatmap_base64 || result?.gradcam?.image_base64 || result?.gradcam?.image;
  const heatmapSrc = heatmap ? (heatmap.startsWith('data:') ? heatmap : `data:image/jpeg;base64,${heatmap}`) : null;
  const explanation = useMemo(() => copy.explanation.replace('{soil}', safe(result?.soil_type, 'an unknown soil type')).replace('{confidence}', safe(result?.soil_confidence, 'an unavailable')), [copy.explanation, result]);
  useEffect(() => setReportLanguage(language), [language]);
  useEffect(() => {
    const text = result?.ph_guidance || result?.disclaimer;
    if (!text || reportLanguage === 'en') {
      setTranslatedGuidance('');
      return;
    }
    translate.mutate({ text, language: languageNames[reportLanguage] || 'English' }, {
      onSuccess: (data) => setTranslatedGuidance(data?.translated_text || ''),
      onError: () => setTranslatedGuidance(''),
    });
  }, [reportLanguage, result?.ph_guidance, result?.disclaimer]);

  if (query.isLoading) return <div className="page-wrap"><Loading label="Reading your soil..." /></div>;
  if (query.error || !result) return <div className="page-wrap"><ErrorState title="We couldn't load this soil assessment." onRetry={query.refetch} /><Link href="/reports" className="text-link">Back to reports</Link></div>;

  const score = result.soil_health_score;
  const deficiencies = result.deficiencies || [];
  const crops = result.recommended_crops || [];
  const applications = result.applications || [];
  const listen = () => tts.mutate({ text: `${explanation} ${translatedGuidance || result.ph_guidance || ''}`, language: languageNames[reportLanguage] || 'English' }, { onSuccess: (audio) => { if (audio?.audio_base64) new Audio(`data:${audio.mime_type};base64,${audio.audio_base64}`).play(); } });

  return <div className="page-wrap">
    <Link href="/reports" className="back-link"><ArrowLeft size={15} /> {reportT('back')}</Link>
    <PageHeader eyebrow={reportT('title')} title={result.field_name || reportT('assessment')} description={reportT('description')} action={<div className="result-actions"><label className="report-language">{reportT('language')}<select className="input" value={reportLanguage} onChange={(event) => setReportLanguage(event.target.value)}><option value="en">English</option><option value="hi">Hindi</option><option value="kn">Kannada</option><option value="te">Telugu</option></select></label><button className="btn btn-secondary" type="button" onClick={listen}><Bot size={16} /> {tts.isPending ? reportT('preparing') : reportT('readAloud')}</button><button className="btn btn-primary" type="button" onClick={() => generateSoilHealthReport(result, reportLanguage)}><Download size={16} /> {reportT('download')}</button></div>} />
    <section className="report-meta card"><span>{copy.field}: {safe(result.field_name)}</span><span>{copy.region}: {safe(result.region)}</span><span>{copy.date}: {safe(result.sampled_at ? new Date(result.sampled_at).toLocaleDateString() : null)}</span><span>{copy.id}: {safe(result.id)}</span></section>
    <section className="summary-grid"><div className="summary-card card"><span className="summary-label">{reportT('score')}</span><strong className="summary-value">{safe(score)} / 100</strong></div><div className="summary-card card"><span className="summary-label">{reportT('condition')}</span><strong className="summary-value">{safe(result.overall_status)}</strong></div><div className="summary-card card"><span className="summary-label">{reportT('risk')}</span><strong className="summary-value">{safe(result.degradation_risk?.risk_level)}</strong><span className="muted-copy">{reportT('riskIndex')}: {safe(result.degradation_risk?.risk_index)}</span></div></section>
    <section className="card report-section"><div className="section-head"><div><div className="eyebrow">{reportT('nutrients')}</div><h2>{reportT('measured')}</h2></div></div><div className="nutrient-table">{reportCopy[reportLanguage]?.nutrientNames.map((label, index) => <div className="nutrient-line" key={label}><strong>{label}</strong><span>{safe([result.nitrogen, result.phosphorus, result.potassium, result.ph, result.organic_matter, result.moisture][index])} {reportCopy[reportLanguage].units[index]}</span><StatusBadge status={index === 3 ? 'Measured' : deficiencies.find((item) => item.nutrient?.toLowerCase().includes(['nitrogen', 'phosphorus', 'potassium'][index]?.toLowerCase()))?.severity || 'Measured'} tone="good" /></div>)}</div></section>
      <section className="card report-section"><div className="section-head"><div><div className="eyebrow">{reportT('vision')}</div><h2>{reportT('visionTitle')}</h2></div><Sprout size={19} /></div><div className="vision-stats"><span>{copy.predicted}<strong>{safe(result.soil_type)}</strong></span><span>{copy.model}<strong>{safe(result.soil_confidence)}%</strong></span><span>{copy.hybrid}<strong>{safe(result.hybrid_fusion?.score || result.hybrid_fusion?.hybrid_score)} / 100</strong></span></div>{result.image_url && <img className="analysis-image" src={result.image_url} alt={copy.predicted} />}</section>
    <section className="card report-section"><button className="disclosure" type="button" onClick={() => setTechnical(!technical)}><span><BookOpen size={17} /> {copy.explain}</span><ChevronDown size={17} /></button><p className="readable-copy">{explanation}</p>{technical && <div className="explainability-grid"><div><div className="eyebrow">{copy.gradcam}</div>{heatmapSrc ? <img className="analysis-image" src={heatmapSrc} alt={copy.gradcam} /> : <p className="muted-copy">{copy.unavailableGradcam}</p>}<small className="muted-copy">{copy.highlighted}</small></div><div><div className="eyebrow">{copy.shap}</div>{shapFeatures.length ? <div className="shap-list">{shapFeatures.map((item, index) => <div className="shap-row" key={item.feature || index}><strong>{item.feature || 'Feature'}</strong><span className={Number(item.shap_value) < 0 ? 'negative' : 'positive'}>{Number.isFinite(Number(item.shap_value)) ? Number(item.shap_value).toFixed(3) : safe(item.impact)}</span></div>)}</div> : <p className="muted-copy">{copy.unavailable}</p>}<small className="muted-copy">{copy.shapNote}</small></div></div>}</section>
    {crops.length > 0 && <section className="card report-section"><div className="section-head"><div><div className="eyebrow">{reportT('crops')}</div><h2>{copy.cropsTitle}</h2></div><Wheat size={19} /></div><div className="recommendation-list">{crops.slice(0, 8).map((crop, index) => <div className="recommendation-row" key={index}><strong>{index + 1}. {itemName(crop)}</strong><span>{crop?.compatibility_score ?? crop?.suitability ?? crop?.confidence ?? copy.reviewed}{typeof crop === 'object' && (crop.compatibility_score || crop.suitability || crop.confidence) ? '%' : ''}</span></div>)}</div></section>}
    {applications.length > 0 && <section className="card report-section"><div className="section-head"><div><div className="eyebrow">{reportT('fertilizer')}</div><h2>{copy.fertilizerTitle}</h2></div><Leaf size={19} /></div><div className="recommendation-list">{applications.map((item, index) => <div className="recommendation-row" key={index}><strong>{safe(item.nutrient)} · {safe(item.formulation)}</strong><span>{safe(item.indicative_dose_kg_per_ha)}{item.indicative_dose_kg_per_ha ? ' kg/ha' : ''} · {safe(item.schedule)}</span></div>)}</div></section>}
    <section className="card report-section"><div className="section-head"><div><div className="eyebrow">{reportT('trend')}</div><h2>{copy.trendTitle}</h2></div><LineChart size={19} /></div>{trend ? <><div className="trend-summary"><span>{copy.trend}<strong>{safe(trend.trend)}</strong></span><span>{copy.projection}<strong>{safe(trend.predicted_health_score_90_days)}</strong></span></div><TrendChart history={trend.history || []} emptyLabel={copy.noHistory} /><div className="history-list">{(trend.history || []).map((item, index) => <div className="history-row" key={index}><strong>{new Date(item.date).toLocaleDateString()}</strong><span>N {safe(item.nitrogen)} · P {safe(item.phosphorus)} · K {safe(item.potassium)} · pH {safe(item.ph)}</span><b>Score {safe(item.health_score)}</b></div>)}</div></> : <p className="muted-copy">{copy.noHistory}</p>}</section>
    <section className="card report-section"><div className="eyebrow">{reportT('notes')}</div><h2>{reportT('guidance')}</h2><p className="readable-copy">{translatedGuidance || safe(result.ph_guidance, 'Review the nutrient and crop recommendations with local agricultural guidance.')}</p><p className="muted-copy">{safe(result.disclaimer)}</p></section>
  </div>;
}
