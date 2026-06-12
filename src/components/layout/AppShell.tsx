import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { TopNavbar } from './TopNavbar';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { BottomNav } from './BottomNav';
import { useMediaQuery } from '../../hooks/useMediaQuery';

export function AppShell() {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1100px)');
  const [manualCollapsed, setManualCollapsed] = useState(false);
  const collapsed = isTablet || manualCollapsed;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopNavbar />
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {!isMobile && <Sidebar collapsed={collapsed} onToggle={() => setManualCollapsed((c) => !c)} />}
        <main style={{ flex: 1, minWidth: 0, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Outlet />
        </main>
      </div>
      {isMobile ? <BottomNav /> : <StatusBar />}
    </div>
  );
}
