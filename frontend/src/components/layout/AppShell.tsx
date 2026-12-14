import { WorkspacePageBoundary } from "./WorkspacePageBoundary";
import { AppearancePicker } from "./AppearancePicker";
import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { MobileNavbar } from "./MobileNavbar";
import { StrategistDrawer } from "../../features/strategist/components/StrategistDrawer";
import { ConfigDrawer } from "../../features/dashboard/components/ConfigDrawer";
import { ResumeModal } from "../../features/dashboard/components/ResumeModal";
import { useResumeContext } from "../../contexts/ResumeContext";

export const AppShell = () => {
  const location = useLocation();
  const mainRef = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [location.pathname]);
  const {
    exportBackup,
    file,
    isReady,
    parsedResume,
    showStrategist,
    setShowStrategist,
    strategistQuery,
    showConfigDrawer,
  } = useResumeContext();

  const hasDocument = Boolean(file || isReady || parsedResume);

  return (
    <div className="app-shell flex bg-bg-base text-text-primary selection:bg-accent-functional/30 relative overflow-hidden h-[100dvh]">
      <div className="app-background" aria-hidden="true" />

      {hasDocument && <Sidebar />}

      <div className="flex-1 flex flex-col relative z-10 min-w-0 h-full overflow-hidden">
        {!hasDocument && (
          <div className="desk-design"><header>
            <Link to="/dashboard" aria-label="Dashboard" className="brand"><img src="/app-icon.svg?v=4" alt="" width="24" height="24" /><span>MatchMyRole</span></Link>
            <div className="desk-header-actions">
              <nav aria-label="Workspace" className="desk-switch">
                <Link to="/dashboard" aria-current={["/", "/dashboard"].includes(location.pathname) ? "page" : undefined}>Desk</Link>
                <Link to="/builder" aria-current={location.pathname === "/builder" ? "page" : undefined}>Resume builder</Link>
              </nav>
              <AppearancePicker />
            </div>
          </header></div>
        )}
        {(isReady || parsedResume) && <Topbar />}

        <main
          ref={mainRef}
          id="main-content"
          className="app-main flex-1 min-h-0 relative overflow-y-auto"
        >
          <WorkspacePageBoundary key={location.pathname} exportBackup={exportBackup}>
          <React.Suspense
            fallback={
              <p role="status" className="p-6 text-text-secondary">
                Loading workspace…
              </p>
            }
          >
            <Outlet />
          </React.Suspense>
          </WorkspacePageBoundary>
        </main>
      </div>

      {hasDocument && !showConfigDrawer && !showStrategist && <MobileNavbar />}

      <StrategistDrawer
        isOpen={showStrategist}
        onClose={() => setShowStrategist(false)}
        initialQuery={strategistQuery}
      />

      <ConfigDrawer />
      <ResumeModal />
    </div>
  );
};
