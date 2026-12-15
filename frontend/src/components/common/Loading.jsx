import Logo from '@/components/common/Logo';

export default function Loading({ label = 'Reading your soil...' }) {
  return (
    <div className="loading-state" role="status">
      <Logo />
      <span>{label}</span>
    </div>
  );
}
