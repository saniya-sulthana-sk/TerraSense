export default function MetricCard({ icon: Icon, label, value, unit, status }) {
  const empty = value === null || value === undefined;

  return (
    <div className="metric-card card">
      <div className="metric-icon"><Icon size={18} /></div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">
        {empty ? <span className="metric-empty">Not analyzed yet</span> : <>{value}{unit && <small>{unit}</small>}</>}
      </div>
      <div className="metric-status">{empty ? 'Start with a soil check' : status}</div>
    </div>
  );
}
