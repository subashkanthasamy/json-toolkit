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
          display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: 11,
          background: 'color-mix(in srgb, var(--primary) 16%, transparent)', color: 'var(--primary)',
        }}>
          <Icon size={20} />
        </span>
      )}
      <div>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{title}</h1>
        {subtitle && <p style={{ margin: '2px 0 0', color: 'var(--text-muted)', fontSize: 13 }}>{subtitle}</p>}
      </div>
    </div>
  );
}
