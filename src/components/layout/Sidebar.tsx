import React, { useMemo, useState, useEffect } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Search,
  ShieldCheck,
  Database,
  ScanSearch,
  Sparkles,
  Lock,
  KeyRound,
  UserCheck,
  FileCheck2,
  Send,
  BellRing,
  MapPin,
  Trash2,
  Webhook,
  BarChart3,
  FileSpreadsheet,
  Share2,
  Settings,
  Layers,
  CheckSquare,
  Server,
  FolderLock,
  EyeOff,
  Globe,
  Award,
  BookOpen,
  Tag,
  FlaskConical,
  FileText,
  Building2,
  TrendingUp,
  Activity,
  GraduationCap,
  X,
} from 'lucide-react';
import { MENU_TREE, MenuL1Node, MenuL2Node } from '../../data/menuTree';
import { FeatureItem, LayerName, LAYER_ORDER } from '../../data/featureRegistry';

const L1_ICONS: Record<string, React.ReactNode> = {
  '敏感数据识别': <ScanSearch className="w-4 h-4" />,
  '脱敏算法': <Sparkles className="w-4 h-4" />,
  '脱敏任务管理': <Layers className="w-4 h-4" />,
  '脱敏服务与运维': <Activity className="w-4 h-4" />,
  '分类分级管理': <Tag className="w-4 h-4" />,
  '脱敏算法管理': <Settings className="w-4 h-4" />,
  '动态脱敏': <EyeOff className="w-4 h-4" />,
  '数据水印与溯源': <FileCheck2 className="w-4 h-4" />,
  '数据加密与密钥管理': <KeyRound className="w-4 h-4" />,
  '访问控制与权限': <UserCheck className="w-4 h-4" />,
  '审计与合规': <ShieldCheck className="w-4 h-4" />,
  '数据外发管控': <Send className="w-4 h-4" />,
  '告警与事件处置': <BellRing className="w-4 h-4" />,
  '敏感数据地图与看板': <MapPin className="w-4 h-4" />,
  '数据销毁与生命周期': <Trash2 className="w-4 h-4" />,
  '接口与系统集成': <Webhook className="w-4 h-4" />,
  '安全评估与运营': <BarChart3 className="w-4 h-4" />,
  '报表与查询安全': <FileSpreadsheet className="w-4 h-4" />,
  '数据共享与交换': <Share2 className="w-4 h-4" />,
  '系统管理': <Settings className="w-4 h-4" />,
  '数据安全策略中心': <Lock className="w-4 h-4" />,
  '安全基线核查': <CheckSquare className="w-4 h-4" />,
  '数据库防护': <Database className="w-4 h-4" />,
  '文件与共享目录防护': <FolderLock className="w-4 h-4" />,
  '内部威胁防护': <Server className="w-4 h-4" />,
  '数据跨域传输': <Globe className="w-4 h-4" />,
  '安全考核与责任落实': <Award className="w-4 h-4" />,
  '数据安全台账': <BookOpen className="w-4 h-4" />,
  '数据分类分级运营': <Layers className="w-4 h-4" />,
  '数据安全事件调查': <ScanSearch className="w-4 h-4" />,
  '数据资产标签管理': <Tag className="w-4 h-4" />,
  '安全策略仿真': <FlaskConical className="w-4 h-4" />,
  '合规文档管理': <FileText className="w-4 h-4" />,
  '供应商数据安全': <Building2 className="w-4 h-4" />,
  '数据安全运营指标': <TrendingUp className="w-4 h-4" />,
  '数据使用行为分析': <Activity className="w-4 h-4" />,
  '数据安全培训与考核': <GraduationCap className="w-4 h-4" />,
};

interface SidebarProps {
  activeFeature: FeatureItem;
  onSelectFeature: (feature: FeatureItem) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeFeature,
  onSelectFeature,
  collapsed,
  mobileOpen,
  onCloseMobile,
}) => {
  const [selectedLayer, setSelectedLayer] = useState<LayerName | '全部'>('全部');
  const [keyword, setKeyword] = useState('');
  const [expandedL1, setExpandedL1] = useState<Set<string>>(() => new Set(['l1-1']));
  const [expandedL2, setExpandedL2] = useState<Set<string>>(() => new Set(['l1-1-l2-1']));

  // Automatically expand the active feature's L1 & L2 ancestors when navigated externally
  useEffect(() => {
    for (const l1 of MENU_TREE) {
      if (l1.label === activeFeature.l1) {
        setExpandedL1((prev) => new Set(prev).add(l1.id));
        for (const l2 of l1.children) {
          if (l2.label === activeFeature.l2 && l2.children.length > 0) {
            setExpandedL2((prev) => new Set(prev).add(l2.id));
          }
        }
      }
    }
  }, [activeFeature]);

  const filteredTree = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return MENU_TREE.filter((l1) => {
      if (selectedLayer !== '全部' && l1.layer !== selectedLayer) return false;
      if (!q) return true;
      if (l1.label.toLowerCase().includes(q)) return true;
      return l1.children.some(
        (l2) =>
          l2.label.toLowerCase().includes(q) ||
          l2.children.some((l3) => l3.label.toLowerCase().includes(q))
      );
    }).map((l1) => {
      if (!q || l1.label.toLowerCase().includes(q)) return l1;
      const matchedL2 = l1.children
        .map((l2) => {
          if (l2.label.toLowerCase().includes(q)) return l2;
          const matchedL3 = l2.children.filter((l3) => l3.label.toLowerCase().includes(q));
          if (matchedL3.length > 0) return { ...l2, children: matchedL3 };
          return null;
        })
        .filter(Boolean) as MenuL2Node[];
      return { ...l1, children: matchedL2 };
    });
  }, [selectedLayer, keyword]);

  const toggleL1 = (id: string) => {
    setExpandedL1((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleL2 = (id: string) => {
    setExpandedL2((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleL2Click = (l2: MenuL2Node) => {
    if (l2.children.length > 0) {
      toggleL2(l2.id);
    } else if (l2.feature) {
      onSelectFeature(l2.feature);
      onCloseMobile();
    }
  };

  if (collapsed && !mobileOpen) {
    return (
      <aside className="hidden lg:flex flex-col w-[64px] shrink-0 bg-[#0B1220] border-r border-slate-800/80 text-slate-300 select-none">
        <div className="h-14 flex items-center justify-center border-b border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center shadow-md shadow-sky-500/20">
            <ShieldCheck className="w-4.5 h-4.5 text-white" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto dark-scroll py-2 px-2 space-y-1">
          {MENU_TREE.map((l1) => {
            const isActive = l1.label === activeFeature.l1;
            const firstLeaf =
              l1.children[0]?.feature ?? l1.children[0]?.children[0]?.feature;
            return (
              <button
                key={l1.id}
                title={`${l1.label} (${l1.leafCount})`}
                onClick={() => firstLeaf && onSelectFeature(firstLeaf)}
                className={`w-full h-9 rounded-lg flex items-center justify-center transition-colors ${
                  isActive
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                {L1_ICONS[l1.label] ?? <Layers className="w-4 h-4" />}
              </button>
            );
          })}
        </div>
      </aside>
    );
  }

  const shortLayers: Array<{ key: LayerName | '全部'; label: string }> = [
    { key: '全部', label: '全部' },
    { key: '识别分级层', label: '识别分级' },
    { key: '脱敏加密层', label: '脱敏加密' },
    { key: '策略管控层', label: '策略管控' },
    { key: '监测处置层', label: '监测处置' },
    { key: '运营支撑层', label: '运营支撑' },
    { key: '支撑层', label: '系统支撑' },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[296px] shrink-0 flex flex-col bg-[#0B1220] border-r border-slate-800/90 text-slate-200 select-none transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800/80 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 via-sky-500 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-500/25 shrink-0">
              <ShieldCheck className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold tracking-tight text-white truncate">
                敏感数据防护平台
              </div>
              <div className="text-[10px] font-mono text-sky-400/90 tracking-wider uppercase">
                SDP ENTERPRISE V1.3
              </div>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1 rounded text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Architectural Layer Filter */}
        <div className="px-3 pt-3 pb-2 border-b border-slate-800/70 space-y-2.5 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="过滤一/二/三级菜单..."
              className="w-full h-8 pl-8 pr-7 rounded-lg bg-slate-900/90 border border-slate-700/70 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/70 focus:ring-1 focus:ring-sky-500/30"
            />
            {keyword && (
              <button
                onClick={() => setKeyword('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            {shortLayers.map((sl) => {
              const active = selectedLayer === sl.key;
              return (
                <button
                  key={sl.key}
                  onClick={() => setSelectedLayer(sl.key)}
                  className={`px-2 py-0.5 rounded text-[10.5px] font-medium transition-colors ${
                    active
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'bg-slate-800/50 text-slate-400 border border-transparent hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {sl.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Level Menu Tree */}
        <nav className="flex-1 overflow-y-auto dark-scroll px-2 py-2.5 space-y-1">
          {filteredTree.map((l1: MenuL1Node) => {
            const isL1Open = Boolean(keyword.trim()) || expandedL1.has(l1.id);
            const isL1Active = l1.label === activeFeature.l1;

            return (
              <div key={l1.id} className="rounded-lg">
                {/* Level 1 */}
                <button
                  onClick={() => toggleL1(l1.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-[12.5px] font-medium transition-colors ${
                    isL1Active
                      ? 'bg-slate-800/90 text-white'
                      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                  }`}
                >
                  <span className={isL1Active ? 'text-sky-400' : 'text-slate-400'}>
                    {L1_ICONS[l1.label] ?? <Layers className="w-4 h-4" />}
                  </span>
                  <span className="flex-1 truncate">{l1.label}</span>
                  <span className="text-[10px] font-mono text-slate-500 tabular-nums px-1.5 py-0.2 bg-slate-900/70 rounded">
                    {l1.leafCount}
                  </span>
                  {isL1Open ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  )}
                </button>

                {/* Level 2 */}
                {isL1Open && (
                  <div className="mt-0.5 ml-3 pl-2.5 border-l border-slate-800 space-y-0.5">
                    {l1.children.map((l2) => {
                      const hasL3 = l2.children.length > 0;
                      const isL2Open = Boolean(keyword.trim()) || expandedL2.has(l2.id);
                      const isL2DirectActive =
                        !hasL3 && l2.feature?.id === activeFeature.id;
                      const isL2GroupActive =
                        hasL3 &&
                        l1.label === activeFeature.l1 &&
                        l2.label === activeFeature.l2;

                      return (
                        <div key={l2.id}>
                          <button
                            onClick={() => handleL2Click(l2)}
                            className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left text-[12px] transition-colors ${
                              isL2DirectActive
                                ? 'bg-sky-500/18 text-sky-300 font-medium border-l-2 border-sky-400 rounded-l-none'
                                : isL2GroupActive
                                ? 'text-sky-200 font-medium bg-slate-800/40'
                                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isL2DirectActive
                                  ? 'bg-sky-400'
                                  : hasL3
                                  ? 'bg-slate-500'
                                  : 'bg-slate-700'
                              }`}
                            />
                            <span className="flex-1 truncate">{l2.label}</span>
                            {hasL3 && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-slate-500">
                                {l2.children.length}
                                {isL2Open ? (
                                  <ChevronDown className="w-3 h-3" />
                                ) : (
                                  <ChevronRight className="w-3 h-3" />
                                )}
                              </span>
                            )}
                          </button>

                          {/* Level 3 */}
                          {hasL3 && isL2Open && (
                            <div className="mt-0.5 ml-2.5 pl-2.5 border-l border-slate-800/80 space-y-0.5">
                              {l2.children.map((l3) => {
                                const isL3Active = l3.feature.id === activeFeature.id;
                                return (
                                  <button
                                    key={l3.id}
                                    onClick={() => {
                                      onSelectFeature(l3.feature);
                                      onCloseMobile();
                                    }}
                                    className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left text-[11.5px] transition-colors ${
                                      isL3Active
                                        ? 'bg-sky-500/20 text-sky-300 font-medium border-l-2 border-sky-400 rounded-l-none'
                                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                                    }`}
                                  >
                                    <span className="truncate flex-1">{l3.label}</span>
                                    <span className="text-[9.5px] font-mono text-slate-600 tabular-nums">
                                      #{l3.feature.seq}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer System Telemetry */}
        <div className="px-3 py-2.5 border-t border-slate-800/80 bg-slate-950/40 text-[11px] text-slate-400 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>旁路探针在线 · 99.8%</span>
          </div>
          <span className="font-mono text-[10px] text-slate-500">466 菜单项</span>
        </div>
      </aside>
    </>
  );
};
