import React, { useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  ChevronRight,
  BookOpenCheck,
  LogOut,
  Shield,
  UserCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { FeatureItem } from '../../data/featureRegistry';
import { usePlatform } from '../../store/platformStore';

interface TopbarProps {
  activeFeature: FeatureItem;
  onOpenCommand: () => void;
  onToggleCollapse: () => void;
  collapsed: boolean;
  onOpenMobile: () => void;
  onOpenLoginPreview: () => void;
}

const ROLES = ['数据安全管理员', '数据Owner', '审计员', '业务人员'];

export const Topbar: React.FC<TopbarProps> = ({
  activeFeature,
  onOpenCommand,
  onToggleCollapse,
  collapsed,
  onOpenMobile,
  onOpenLoginPreview,
}) => {
  const { currentUser, currentRole, setCurrentRole, logout, auditLogs } = usePlatform();
  const [showSpecDrawer, setShowSpecDrawer] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <>
      <header className="h-14 bg-white border-b border-slate-200/90 px-4 flex items-center justify-between gap-3 shrink-0 z-30">
        {/* Left: Collapse + Breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onOpenMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            title="打开菜单"
          >
            <Menu className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title={collapsed ? '展开菜单栏' : '收起菜单栏'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          <div className="flex items-center gap-1.5 text-xs min-w-0">
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium shrink-0">
              {activeFeature.layer}
            </span>
            <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span className="text-slate-500 truncate max-w-[130px]">{activeFeature.l1}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span className={activeFeature.l3 ? 'text-slate-500 truncate max-w-[140px]' : 'font-semibold text-slate-900 truncate'}>
              {activeFeature.l2}
            </span>
            {activeFeature.l3 && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                <span className="font-semibold text-slate-900 truncate">{activeFeature.l3}</span>
              </>
            )}
          </div>
        </div>

        {/* Right: Quick Search, Spec Drawer, Role, Alerts, User */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenCommand}
            className="hidden md:flex items-center gap-2 h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-xs text-slate-500 transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>快速跳转 467 项功能...</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-200 rounded text-slate-500">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={() => setShowSpecDrawer(true)}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-sky-200 bg-sky-50/70 hover:bg-sky-100/80 text-xs font-medium text-sky-700 transition-colors"
            title="查看本功能在清单与技术规范书中的对应要求"
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">规范对照</span>
            <span className="font-mono text-[11px] bg-white/80 px-1 rounded text-sky-800">
              #{activeFeature.seq}
            </span>
          </button>

          {/* Role Switcher */}
          <div className="hidden xl:flex items-center gap-1.5 h-8 px-2 rounded-lg border border-slate-200 bg-white text-xs">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              className="bg-transparent text-slate-700 font-medium focus:outline-none cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Alerts Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowAlerts((v) => !v);
                setShowUserMenu(false);
              }}
              className="relative h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600"
              title="安全审计与实时动态"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            {showAlerts && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-semibold text-slate-900">实时操作与安全动态</span>
                  <span className="text-[11px] font-mono text-slate-400">
                    共 {auditLogs.length} 条
                  </span>
                </div>
                <div className="mt-2 max-h-64 overflow-y-auto space-y-2">
                  {auditLogs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-[11.5px]"
                    >
                      <div className="flex items-center justify-between text-slate-500">
                        <span className="font-medium text-slate-800">{log.action}</span>
                        <span className="font-mono text-[10px]">{log.time.slice(11)}</span>
                      </div>
                      <p className="text-slate-600 mt-0.5 truncate">{log.target}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu((v) => !v);
                setShowAlerts(false);
              }}
              className="flex items-center gap-2 h-8 pl-2 pr-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs"
            >
              <UserCircle2 className="w-4 h-4 text-sky-600" />
              <span className="font-medium text-slate-800 hidden sm:inline">{currentUser.name}</span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 p-2 z-50 text-xs">
                <div className="px-2.5 py-2 border-b border-slate-100">
                  <div className="font-semibold text-slate-900">
                    {currentUser.name} ({currentUser.account})
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {currentUser.dept} · {currentRole}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    onOpenLoginPreview();
                  }}
                  className="w-full mt-1 flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-slate-100 text-left"
                >
                  <Shield className="w-3.5 h-3.5 text-sky-600" />
                  <span>查看登录认证页面 (#67)</span>
                </button>
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-rose-600 hover:bg-rose-50 text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>安全退出登录</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Spec Requirement Verification Drawer */}
      {showSpecDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono text-sky-600 uppercase">
                  功能清单与技术规范书核对 · 序号 #{activeFeature.seq}
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {activeFeature.l3 || activeFeature.l2}
                </h3>
              </div>
              <button
                onClick={() => setShowSpecDrawer(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 overflow-y-auto text-xs leading-relaxed">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="text-slate-400">所属架构层级</div>
                  <div className="font-semibold text-slate-800 mt-1">{activeFeature.layer}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="text-slate-400">估算工作量</div>
                  <div className="font-semibold text-slate-800 mt-1 font-mono">
                    {activeFeature.mandays} 人天
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="text-slate-400">一级模块</div>
                  <div className="font-semibold text-slate-800 mt-1">{activeFeature.l1}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="text-slate-400">二 / 三级菜单</div>
                  <div className="font-semibold text-slate-800 mt-1">
                    {activeFeature.l2}
                    {activeFeature.l3 ? ` / ${activeFeature.l3}` : ' (独立页面)'}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/50">
                <div className="font-semibold text-sky-900 mb-1.5">功能清单与规范书需求原文</div>
                <p className="text-slate-700 leading-6">{activeFeature.desc}</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/80 space-y-2">
                <div className="font-semibold text-slate-900">交互与验收对齐说明</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600">
                  <li>页面路径与功能清单三级结构 1:1 严格对应，无空页面或占位交付。</li>
                  <li>支持检索筛选、业务数据维护、操作留痕同步写入平台审计流。</li>
                  <li>主数据（分级、分类、敏感资产、规则模板）跨模块实时联动生效。</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
