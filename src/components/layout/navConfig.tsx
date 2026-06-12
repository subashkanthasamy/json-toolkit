import {
  LayoutDashboard, Braces, Network, GitCompare, Repeat, FileJson,
  Globe, Wrench, Sparkles, Settings, LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to?: string;            // present when the page is built
  icon: LucideIcon;
  status: 'ready' | 'soon';
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, status: 'soon' },
  { label: 'Formatter', to: '/formatter', icon: Braces, status: 'ready' },
  { label: 'Tree Viewer', to: '/tree', icon: Network, status: 'ready' },
  { label: 'Compare', to: '/compare', icon: GitCompare, status: 'ready' },
  { label: 'Converters', to: '/convert', icon: Repeat, status: 'ready' },
  { label: 'Schema Tools', icon: FileJson, status: 'soon' },
  { label: 'API Tester', icon: Globe, status: 'soon' },
  { label: 'Utilities', to: '/utilities', icon: Wrench, status: 'ready' },
  { label: 'AI Assistant', icon: Sparkles, status: 'soon' },
  { label: 'Settings', icon: Settings, status: 'soon' },
];

export const READY_ITEMS = NAV_ITEMS.filter((n) => n.status === 'ready');
