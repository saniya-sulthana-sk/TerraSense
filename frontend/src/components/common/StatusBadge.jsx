export default function StatusBadge({ status = 'Needs attention', tone = 'warn' }) {
  return <span className={`badge badge-${tone}`}>{status}</span>;
}
