import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
}

export function PageHeader({ title, subtitle, icon: Icon }: PageHeaderProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {Icon && (
        <span style={{
          display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: 8,
          background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-muted)',
        }}>
          <Icon size={17} />
        </span>
      )}
      <div>
        <h1 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{title}</h1>
        {subtitle && <p style={{ margin: '1px 0 0', color: 'var(--text-muted)', fontSize: 12.5 }}>{subtitle}</p>}
      </div>
    </div>
  );
}
