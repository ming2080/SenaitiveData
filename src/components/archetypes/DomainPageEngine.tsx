import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  Download,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  FlaskConical,
  Play,
  RotateCcw,
  FolderTree,
  FileText,
  GitCompare,
  Sparkles,
  X,
} from 'lucide-react';
import { FeatureItem } from '../../data/featureRegistry';
import { buildDomainBlueprint, DomainRow } from '../../data/domainModelGenerator';
import { LevelBadge, StatusBadge, exportRowsToCsv } from '../shared/Badges';
import { usePlatform } from '../../store/platformStore';
import { useToast } from '../shared/Toast';

interface DomainPageEngineProps {
  feature: FeatureItem;
}

export const DomainPageEngine: React.FC<DomainPageEngineProps> = ({ feature }) => {
  const { levels, recordAudit, auditLogs } = usePlatform();
  const { pushToast } = useToast();

  const blueprint = useMemo(() => buildDomainBlueprint(feature), [feature]);

  const [rows, setRows] = useState<DomainRow[]>(blueprint.rows);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('全部');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [detailRow, setDetailRow] = useState<DomainRow | null>(null);
  const [editingRow, setEditingRow] = useState<DomainRow | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Archetype-specific interactive states
  const [testInput, setTestInput] = useState('');
  const [testResult, setTestResult] = useState<string | null>(null);
  const [diffList, setDiffList] = useState(blueprint.diffPairs);
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardRunning, setWizardRunning] = useState(false);
  const [wizardProgress, setWizardProgress] = useState(0);
  const [selectedTreeId, setSelectedTreeId] = useState('tn-1');
  const [reportPeriod, setReportPeriod] = useState('2026年 Q4 (12月)');
  const [approvalComment, setApprovalComment] = useState('');
  const [approvalTarget, setApprovalTarget] = useState<DomainRow | null>(null);

  useEffect(() => {
    setRows(blueprint.rows);
    setDiffList(blueprint.diffPairs);
    setSearch('');
    setLevelFilter('全部');
    setSelectedIds(new Set());
    setDetailRow(null);
    setEditingRow(null);
    setTestInput('');
    setTestResult(null);
    setWizardStep(1);
    setWizardProgress(0);
    setWizardRunning(false);
  }, [feature.id, blueprint]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (levelFilter !== '全部' && r.level !== levelFilter) return false;
      if (!q) return true;
      return Object.values(r).some((v) => String(v).toLowerCase().includes(q));
    });
  }, [rows, search, levelFilter]);

  const title = feature.l3 || feature.l2;

  const openCreateModal = () => {
    setIsNew(true);
    setEditingRow({
      id: `${feature.id}-${Date.now()}`,
      name: `新建${title}条目`,
      target: `SDP-${feature.seq}-NEW`,
      level: 'L3 敏感',
      metric: '100% 校验通过',
      owner: '数据安全管理部',
      status: feature.archetype === 'approval-flow' ? '待审批' : '生效',
    });
  };

  const handleSaveRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;
    if (isNew) {
      setRows((prev) => [editingRow, ...prev]);
      recordAudit(title, `新增${blueprint.entityTitle}`, editingRow.name);
      pushToast(`已新增「${editingRow.name}」`, 'success');
    } else {
      setRows((prev) => prev.map((r) => (r.id === editingRow.id ? editingRow : r)));
      recordAudit(title, `更新${blueprint.entityTitle}`, editingRow.name);
      pushToast(`已保存「${editingRow.name}」修改`, 'success');
    }
    setEditingRow(null);
  };

  const handleDeleteRow = (row: DomainRow) => {
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    recordAudit(title, '删除记录', row.name);
    pushToast(`已删除「${row.name}」`, 'info');
  };

  const handleBatchDelete = () => {
    if (selectedIds.size === 0) return;
    setRows((prev) => prev.filter((r) => !selectedIds.has(r.id)));
    recordAudit(title, '批量删除记录', `${selectedIds.size} 条`);
    pushToast(`已批量移除 ${selectedIds.size} 条记录`, 'info');
    setSelectedIds(new Set());
  };

  const handleExport = () => {
    exportRowsToCsv(
      `${title}_${feature.seq}.csv`,
      blueprint.columns.map((c) => c.label),
      filteredRows.map((r) => blueprint.columns.map((c) => r[c.key] ?? ''))
    );
    recordAudit(title, '导出业务清单', `共 ${filteredRows.length} 条`);
    pushToast(`已导出 ${filteredRows.length} 条记录至 CSV`, 'success');
  };

  const runSandboxTest = () => {
    const val = testInput.trim() || blueprint.testPlaceholder;
    setTestResult(
      `[校验通过] 输入对象「${val}」已按 ${title} 规则执行模拟计算：命中等级 L3/L4 防护要求，策略未冲突，耗时 12ms。`
    );
    recordAudit(title, '执行规则试运行/测试', val);
    pushToast('规则测试验证完成', 'success');
  };

  const runWizardExecution = () => {
    setWizardRunning(true);
    setWizardProgress(25);
    setTimeout(() => setWizardProgress(68), 350);
    setTimeout(() => {
      setWizardProgress(100);
      setWizardRunning(false);
      setWizardStep(4);
      recordAudit(title, '完成引导流程执行', `功能点 #${feature.seq}`);
      pushToast(`「${title}」流程执行完成并已留痕`, 'success');
    }, 800);
  };

  return (
    <div className="space-y-4">
      {/* KPI Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {blueprint.kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-xl border border-slate-200/90 px-4 py-3.5 flex flex-col justify-between"
          >
            <div className="text-[11.5px] text-slate-500">{kpi.label}</div>
            <div className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
              {kpi.value}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">{kpi.hint}</div>
          </div>
        ))}
      </div>

      {/* Archetype-specific top interactive module */}
      {feature.archetype === 'analytics-dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{title} · 业务域分布柱状分析</h3>
              <span className="text-[11px] font-mono text-slate-400">统一口径实时聚合</span>
            </div>
            <div className="space-y-2.5 pt-1 text-xs">
              {blueprint.chartBars.map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-700">{bar.label}</span>
                    <span className="font-mono text-slate-600">{bar.value} 项 ({bar.pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${bar.pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">指标说明与下钻核对</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-5">{feature.desc}</p>
            </div>
            <div className="mt-4 p-3 rounded-lg bg-sky-50/70 border border-sky-200/80 text-xs text-sky-900">
              当前统计口径与平台全局主数据一致，点击下方明细行可下钻核查具体库表与处理记录。
            </div>
          </div>
        </div>
      )}

      {feature.archetype === 'rule-sandbox' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-sky-600" />
              <h3 className="text-sm font-bold text-slate-900">{title} · 策略规则在线验证沙盒</h3>
            </div>
            <span className="text-[11px] text-slate-400">修改规则后即时预览效果</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder={blueprint.testPlaceholder}
              className="flex-1 min-w-[260px] h-9 px-3 rounded-lg border border-slate-200 font-mono"
            />
            <button
              onClick={runSandboxTest}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700"
            >
              <Play className="w-3.5 h-3.5" />
              运行测试验证
            </button>
          </div>
          {testResult && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-[11.5px]">
              {testResult}
            </div>
          )}
        </div>
      )}

      {feature.archetype === 'diff-audit' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-sky-600" />
              <h3 className="text-sm font-bold text-slate-900">{title} · 双端并列比对与差异核查</h3>
            </div>
            <button
              onClick={() => {
                setDiffList((prev) =>
                  prev.map((d) => ({ ...d, matched: true, note: '已完成拉齐整改并复核一致' }))
                );
                recordAudit(title, '一键核对并拉齐差异项', '全部差异项');
                pushToast('已完成差异项对齐与留痕', 'success');
              }}
              className="h-8 px-3 rounded-lg bg-sky-600 text-white text-xs font-medium"
            >
              一键拉齐差异项
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3">比对对象</th>
                  <th className="py-2.5 px-3">基准侧 / 处理前</th>
                  <th className="py-2.5 px-3">对照侧 / 处理后</th>
                  <th className="py-2.5 px-3">核对结论</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {diffList.map((d) => (
                  <tr key={d.object} className={!d.matched ? 'bg-amber-50/70' : ''}>
                    <td className="py-2.5 px-3 font-mono font-medium text-slate-800">{d.object}</td>
                    <td className="py-2.5 px-3 text-slate-600">{d.leftVal}</td>
                    <td className="py-2.5 px-3 text-slate-800 font-medium">{d.rightVal}</td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={d.matched ? '已确认一致' : '存在差异'} />
                      <span className="ml-2 text-[11px] text-slate-500">{d.note}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {feature.archetype === 'wizard-runner' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">{title} · 引导式分步执行工作台</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setWizardStep(1);
                  setWizardProgress(0);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置
              </button>
              <button
                onClick={runWizardExecution}
                disabled={wizardRunning}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 text-white font-medium disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                {wizardRunning ? '执行中...' : '一键运行全流程'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
            {blueprint.wizardSteps.map((st, idx) => {
              const num = idx + 1;
              const active = wizardStep === num;
              const done = wizardStep > num || wizardProgress === 100;
              return (
                <button
                  key={st.title}
                  onClick={() => setWizardStep(num)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-sky-500 bg-sky-50 text-sky-900'
                      : done
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                      : 'border-slate-200 bg-slate-50/50 text-slate-500'
                  }`}
                >
                  <div className="font-semibold">{st.title}</div>
                  <div className="text-[11px] opacity-80 mt-1">{st.summary}</div>
                </button>
              );
            })}
          </div>

          {wizardProgress > 0 && (
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px] text-slate-600">
                <span>实时执行进度</span>
                <span>{wizardProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  style={{ width: `${wizardProgress}%` }}
                  className="h-full bg-sky-600 transition-all duration-300"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {feature.archetype === 'tree-manager' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-4 space-y-2">
            <div className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              {title} · 结构树
            </div>
            {blueprint.treeNodes.map((n) => (
              <div key={n.id} className="space-y-1">
                <button
                  onClick={() => setSelectedTreeId(n.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left ${
                    selectedTreeId === n.id ? 'bg-sky-50 text-sky-700 font-semibold' : 'hover:bg-slate-50'
                  }`}
                >
                  <FolderTree className="w-3.5 h-3.5 text-sky-500" />
                  <span className="flex-1 truncate">{n.name}</span>
                  <span className="font-mono text-[10px] text-slate-400">{n.code}</span>
                </button>
                <div className="ml-5 space-y-1">
                  {n.children?.map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => setSelectedTreeId(ch.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left ${
                        selectedTreeId === ch.id
                          ? 'bg-sky-50 text-sky-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                      <span className="flex-1 truncate">{ch.name}</span>
                      <span className="font-mono text-[10px] text-slate-400">{ch.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
            <div className="font-bold text-slate-900 text-sm">节点属性与权限映射详情</div>
            <p className="text-slate-600 leading-6">
              当前选中目录节点：<span className="font-mono font-semibold text-sky-700">{selectedTreeId}</span>。支持按业务域维护目录层级、调整所属责任部门并同步更新关联台账字段。
            </p>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
              {feature.desc}
            </div>
          </div>
        </div>
      )}

      {feature.archetype === 'report-center' && (
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-600" />
              <h3 className="text-sm font-bold text-slate-900">{title} · 报告自动编制与导出预览</h3>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={reportPeriod}
                onChange={(e) => setReportPeriod(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
              >
                <option>2026年 Q4 (12月)</option>
                <option>2026年 Q3 (9月)</option>
                <option>2026年 全年度</option>
              </select>
              <button
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-sky-600 text-white font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                生成并导出报告
              </button>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">
                《敏感数据防护平台 · {title}（{reportPeriod}）》
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[10.5px]">
                数据截止 2026-12-17 14:00 · 已加电子水印
              </span>
            </div>
            <p className="text-slate-600 leading-6">{feature.desc}</p>
          </div>
        </div>
      )}

      {/* Primary Interactive Operations Toolbar + Data Grid (Present in all domain pages for concrete CRUD/Approval/Drilldown) */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`搜索${blueprint.entityTitle}...`}
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="全部">全部分级</option>
            {levels.map((l) => (
              <option key={l.id} value={l.name}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {selectedIds.size > 0 && (
            <button
              onClick={handleBatchDelete}
              className="h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 font-medium"
            >
              批量删除 ({selectedIds.size})
            </button>
          )}
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            {blueprint.secondaryButtonLabel}
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-medium"
          >
            <Plus className="w-4 h-4" />
            {blueprint.primaryButtonLabel}
          </button>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.size > 0 && selectedIds.size === filteredRows.length}
                    onChange={(e) =>
                      setSelectedIds(
                        e.target.checked ? new Set(filteredRows.map((r) => r.id)) : new Set()
                      )
                    }
                  />
                </th>
                {blueprint.columns.map((col) => (
                  <th key={col.key} className="py-3 px-4">
                    {col.label}
                  </th>
                ))}
                <th className="py-3 px-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(row.id)}
                      onChange={() =>
                        setSelectedIds((prev) => {
                          const n = new Set(prev);
                          if (n.has(row.id)) n.delete(row.id);
                          else n.add(row.id);
                          return n;
                        })
                      }
                    />
                  </td>
                  {blueprint.columns.map((col) => {
                    const val = row[col.key] ?? '-';
                    return (
                      <td key={col.key} className="py-3 px-4">
                        {col.kind === 'level' ? (
                          <LevelBadge level={val} />
                        ) : col.kind === 'status' ? (
                          <StatusBadge status={val} />
                        ) : col.kind === 'mono' ? (
                          <span className="font-mono text-[11.5px] text-slate-700">{val}</span>
                        ) : (
                          <span className="font-medium text-slate-800">{val}</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {feature.archetype === 'approval-flow' && (
                      <button
                        onClick={() => {
                          setApprovalTarget(row);
                          setApprovalComment('经核对分类分级与保护措施符合要求，同意流转。');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium mr-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        审批/复核
                      </button>
                    )}
                    <button
                      onClick={() => setDetailRow(row)}
                      title="查看详情与留痕"
                      className="p-1.5 rounded text-slate-600 hover:bg-slate-100"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setIsNew(false);
                        setEditingRow({ ...row });
                      }}
                      title="编辑"
                      className="p-1.5 rounded text-sky-600 hover:bg-sky-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteRow(row)}
                      title="删除"
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approval Modal */}
      {approvalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">审批与双人复核 · {approvalTarget.name}</h3>
              <button onClick={() => setApprovalTarget(null)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div><span className="text-slate-400">对象范围：</span><span className="font-mono">{approvalTarget.target}</span></div>
              <div><span className="text-slate-400">责任部门：</span><span>{approvalTarget.owner}</span></div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">审核意见（必填）</label>
              <textarea
                rows={3}
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setRows((prev) =>
                    prev.map((r) => (r.id === approvalTarget.id ? { ...r, status: '驳回' } : r))
                  );
                  recordAudit(title, '审批退回修改', approvalTarget.name, '告警');
                  pushToast(`已退回「${approvalTarget.name}」`, 'warning');
                  setApprovalTarget(null);
                }}
                className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg border border-rose-200 text-rose-600"
              >
                <XCircle className="w-3.5 h-3.5" />
                退回整改
              </button>
              <button
                onClick={() => {
                  setRows((prev) =>
                    prev.map((r) => (r.id === approvalTarget.id ? { ...r, status: '已审批' } : r))
                  );
                  recordAudit(title, '审批通过并留痕', approvalTarget.name);
                  pushToast(`已审批通过「${approvalTarget.name}」`, 'success');
                  setApprovalTarget(null);
                }}
                className="inline-flex items-center gap-1 h-9 px-4 rounded-lg bg-emerald-600 text-white font-medium"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                通过并生效
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail & Audit Trail Drawer */}
      {detailRow && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 p-5 flex flex-col text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-[11px] font-mono text-sky-600">#{feature.seq} · {title}</div>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5">{detailRow.name}</h3>
              </div>
              <button onClick={() => setDetailRow(null)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-4 space-y-3 flex-1 overflow-y-auto">
              {blueprint.columns.map((c) => (
                <div key={c.key} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="text-slate-400 text-[11px]">{c.label}</div>
                  <div className="font-semibold text-slate-900 mt-1">{detailRow[c.key]}</div>
                </div>
              ))}
              <div className="pt-2">
                <div className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                  操作留痕与审计链
                </div>
                <div className="space-y-2">
                  {auditLogs.slice(0, 4).map((al) => (
                    <div key={al.id} className="p-2.5 rounded-lg border border-slate-200/80 text-[11px]">
                      <div className="flex justify-between text-slate-500">
                        <span className="font-semibold text-slate-800">{al.action}</span>
                        <span className="font-mono">{al.time}</span>
                      </div>
                      <div className="text-slate-600 mt-0.5">{al.actor} ({al.role}) · {al.target}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {editingRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={handleSaveRow}
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-3.5 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">
              {isNew ? blueprint.primaryButtonLabel : `编辑 · ${editingRow.name}`}
            </h3>
            {blueprint.columns.map((c) => (
              <div key={c.key}>
                <label className="block font-medium text-slate-700 mb-1">{c.label}</label>
                {c.kind === 'level' ? (
                  <select
                    value={editingRow[c.key] ?? 'L3 敏感'}
                    onChange={(e) => setEditingRow({ ...editingRow, [c.key]: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
                  >
                    {levels.map((l) => (
                      <option key={l.id} value={l.name}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    required
                    value={editingRow[c.key] ?? ''}
                    onChange={(e) => setEditingRow({ ...editingRow, [c.key]: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                )}
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-slate-600"
              >
                取消
              </button>
              <button type="submit" className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium">
                确认保存
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
