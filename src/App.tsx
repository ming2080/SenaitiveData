import React, { useState, useEffect } from 'react';
import { PlatformProvider, usePlatform } from './store/platformStore';
import { ToastProvider } from './components/shared/Toast';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { CommandPalette } from './components/layout/CommandPalette';
import { LoginPage } from './components/pages/LoginPage';
import { FeatureItem } from './data/featureRegistry';
import { FEATURE_BY_SEQ } from './data/menuTree';
import {
  LevelManageView,
  CategoryTreeView,
  SensitiveWordView,
  ScanTaskListView,
  ScanTaskWizardView,
  ScanRunListView,
  ScanRunDetailView,
  SensitiveDbView,
} from './components/flagship/DiscoveryModules';
import {
  MaskAlgorithmCenterView,
  MaskTemplateView,
  TaskMappingModeView,
  MaskTaskWizardView,
} from './components/flagship/MaskingModules';
import {
  RuntimeOverviewView,
  MaskingMonitorOverviewView,
  WatermarkStyleView,
  WatermarkVerifyView,
  SensitiveMapView,
} from './components/flagship/TelemetryAndMapModules';
import { DomainPageEngine } from './components/archetypes/DomainPageEngine';
import { X, Info } from 'lucide-react';

const DEFAULT_FEATURE = FEATURE_BY_SEQ.get(53) || FEATURE_BY_SEQ.get(1)!;

const PlatformWorkspace: React.FC = () => {
  const { isAuthenticated } = usePlatform();
  const [activeFeature, setActiveFeature] = useState<FeatureItem>(DEFAULT_FEATURE);
  const [openTabs, setOpenTabs] = useState<FeatureItem[]>(() => [
    FEATURE_BY_SEQ.get(53)!,
    FEATURE_BY_SEQ.get(1)!,
    FEATURE_BY_SEQ.get(28)!,
    FEATURE_BY_SEQ.get(178)!,
  ].filter(Boolean));
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [isLoginRoute, setIsLoginRoute] = useState<boolean>(
    () => window.location.pathname === '/login'
  );

  useEffect(() => {
    const onPopState = () => {
      setIsLoginRoute(window.location.pathname === '/login');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!isAuthenticated && window.location.pathname !== '/login') {
      window.history.replaceState(null, '', '/login');
      setIsLoginRoute(true);
    } else if (isAuthenticated && !isLoginRoute && window.location.pathname === '/login') {
      window.history.replaceState(null, '', '/');
    }
  }, [isAuthenticated, isLoginRoute]);

  const navigateToLogin = () => {
    if (window.location.pathname !== '/login') {
      window.history.pushState(null, '', '/login');
    }
    setIsLoginRoute(true);
  };

  const navigateToWorkspace = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    setIsLoginRoute(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelectFeature = (f: FeatureItem) => {
    if (f.seq === 67) {
      navigateToLogin();
      return;
    }
    setActiveFeature(f);
    setOpenTabs((prev) => {
      if (prev.some((t) => t.id === f.id)) return prev;
      return [...prev.slice(-7), f];
    });
  };

  if (!isAuthenticated || isLoginRoute) {
    return <LoginPage onSuccess={navigateToWorkspace} />;
  }

  const renderPage = () => {
    switch (activeFeature.flagshipKey) {
      case 'level-manage':
        return <LevelManageView feature={activeFeature} onNavigate={handleSelectFeature} />;
      case 'category-tree':
        return <CategoryTreeView feature={activeFeature} onNavigate={handleSelectFeature} />;
      case 'sensitive-word':
        return <SensitiveWordView feature={activeFeature} onNavigate={handleSelectFeature} />;
      case 'scan-task-list':
        return <ScanTaskListView feature={activeFeature} onNavigate={handleSelectFeature} />;
      case 'scan-task-wizard':
        return <ScanTaskWizardView feature={activeFeature} onNavigate={handleSelectFeature} />;
      case 'scan-run-list':
        return <ScanRunListView feature={activeFeature} onNavigate={handleSelectFeature} />;
      case 'scan-run-detail':
        return <ScanRunDetailView feature={activeFeature} onNavigate={handleSelectFeature} />;
      case 'sensitive-db':
        return <SensitiveDbView feature={activeFeature} onNavigate={handleSelectFeature} />;
      case 'mask-char':
      case 'mask-keyword':
      case 'mask-round':
      case 'mask-shift':
      case 'mask-encrypt':
      case 'mask-hash':
      case 'mask-sql':
        return <MaskAlgorithmCenterView feature={activeFeature} />;
      case 'mask-template':
        return <MaskTemplateView feature={activeFeature} />;
      case 'task-mapping':
        return <TaskMappingModeView feature={activeFeature} />;
      case 'task-wizard':
        return <MaskTaskWizardView feature={activeFeature} />;
      case 'overview-runtime':
        return <RuntimeOverviewView feature={activeFeature} />;
      case 'overview-masking':
        return <MaskingMonitorOverviewView feature={activeFeature} />;
      case 'watermark-style':
        return <WatermarkStyleView feature={activeFeature} />;
      case 'watermark-verify':
        return <WatermarkVerifyView feature={activeFeature} />;
      case 'sensitive-map':
        return <SensitiveMapView feature={activeFeature} />;
      default:
        return <DomainPageEngine feature={activeFeature} />;
    }
  };

  const pageTitle = activeFeature.l3 || activeFeature.l2;

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#F4F6FA]">
      <Sidebar
        activeFeature={activeFeature}
        onSelectFeature={handleSelectFeature}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar
          activeFeature={activeFeature}
          onOpenCommand={() => setCommandOpen(true)}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          collapsed={collapsed}
          onOpenMobile={() => setMobileOpen(true)}
          onOpenLoginPreview={navigateToLogin}
        />

        {/* Quick Multi-Tab Workspace Bar */}
        <div className="h-9 bg-white/80 border-b border-slate-200/80 px-4 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {openTabs.map((tab) => {
            const active = tab.id === activeFeature.id;
            const label = tab.l3 || tab.l2;
            return (
              <div
                key={tab.id}
                onClick={() => setActiveFeature(tab)}
                className={`group inline-flex items-center gap-1.5 h-6.5 px-2.5 rounded-md text-[11.5px] cursor-pointer shrink-0 transition-colors ${
                  active
                    ? 'bg-sky-50 text-sky-700 font-semibold border border-sky-200/90'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <span className="font-mono text-[10px] opacity-60">#{tab.seq}</span>
                <span className="truncate max-w-[140px]">{label}</span>
                {openTabs.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = openTabs.filter((t) => t.id !== tab.id);
                      setOpenTabs(next);
                      if (active && next.length > 0) setActiveFeature(next[next.length - 1]);
                    }}
                    className="opacity-40 group-hover:opacity-100 hover:text-rose-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Main Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {/* Page Header & Requirement Summary */}
          <div className="bg-white rounded-xl border border-slate-200/90 px-5 py-4 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">{pageTitle}</h1>
                <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200/80 font-mono text-[11px] font-medium">
                  功能点 #{activeFeature.seq}
                </span>
                {activeFeature.l3 && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]">
                    三级菜单 · {activeFeature.l2}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {activeFeature.layer} · {activeFeature.l1}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
              <span>{activeFeature.desc}</span>
            </p>
          </div>

          {/* Active Feature Workspace */}
          <div key={activeFeature.id} className="animate-fade-up">
            {renderPage()}
          </div>
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onSelect={handleSelectFeature}
      />
    </div>
  );
};

export function App() {
  return (
    <ToastProvider>
      <PlatformProvider>
        <PlatformWorkspace />
      </PlatformProvider>
    </ToastProvider>
  );
}

export default App;
