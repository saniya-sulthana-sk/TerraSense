import { ArrowRight } from 'lucide-react';
import { Link } from 'wouter';

export default function EmptyState({ icon: Icon, title, description, href, action, onAction }) {
  return (
    <div className="empty-state card">
      {Icon && <div className="empty-icon"><Icon size={24} /></div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {href && <Link className="btn btn-primary" href={href}>{action}<ArrowRight size={15} /></Link>}
      {onAction && <button className="btn btn-primary" type="button" onClick={onAction}>{action}</button>}
    </div>
  );
}
