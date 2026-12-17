import React, { useState, useMemo } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Search,
  Edit3,
  Trash2,
  FolderTree,
  ChevronRight,
  ChevronDown,
  FlaskConical,
  BookDown,
  Play,
  Square,
  Copy,
  Snowflake,
  CheckCircle2,
  DatabaseZap,
  Tag,
  Download,
  X,
} from 'lucide-react';
import {
  usePlatform,
  SensitivityLevel,
  CategoryNode,
  SensitiveWordRule,
  ScanTask,
} from '../../store/platformStore';
import { LevelBadge, StatusBadge, exportRowsToCsv } from '../shared/Badges';
import { useToast } from '../shared/Toast';
import { FeatureItem } from '../../data/featureRegistry';
import { FEATURE_BY_SEQ } from '../../data/menuTree';

interface FlagshipProps {
  feature: FeatureItem;
  onNavigate: (f: FeatureItem) => void;
}

/* =========================================================
   #1 分级管理 (level-manage)
   ========================================================= */
export const LevelManageView: React.FC<FlagshipProps> = () => {
  const { levels, setLevels, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<SensitivityLevel | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return levels.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.feature.toLowerCase().includes(q) ||
        l.typicalData.toLowerCase().includes(q)
    );
  }, [levels, search]);

  const moveLevel = (idx: number, dir: -1 | 1) => {
    const target = filtered[idx];
    const realIdx = levels.findIndex((x) => x.id === target.id);
    const swapIdx = realIdx + dir;
    if (swapIdx < 0 || swapIdx >= levels.length) return;
    const copy = [...levels];
    [copy[realIdx], copy[swapIdx]] = [copy[swapIdx], copy[realIdx]];
    const normalized = copy.map((item, i) => ({ ...item, priority: i + 1 }));
    setLevels(normalized);
    recordAudit('分级管理', dir === -1 ? '上移分级优先级' : '下移分级优先级', target.name);
    pushToast(`已${dir === -1 ? '上移' : '下移'}「${target.name}」排序`, 'success');
  };

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `lvl-${Date.now()}`,
      code: `L${levels.length + 1}`,
      name: `L${levels.length + 1} 自定义级别`,
      priority: levels.length + 1,
      feature: '',
      typicalData: '',
      controlTone: '脱敏 + 访问控制',
      fieldCount: 0,
      updatedAt: '2026-12-17 14:00',
    });
  };

  const saveLevel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    if (isNew) {
      setLevels((prev) => [...prev, editing]);
      recordAudit('分级管理', '新增敏感级别', editing.name);
      pushToast(`已新增敏感分级「${editing.name}」`, 'success');
    } else {
      setLevels((prev) => prev.map((l) => (l.id === editing.id ? editing : l)));
      recordAudit('分级管理', '编辑敏感级别', editing.name);
      pushToast(`已更新「${editing.name}」配置`, 'success');
    }
    setEditing(null);
  };

  const deleteLevel = (item: SensitivityLevel) => {
    if (levels.length <= 1) {
      pushToast('至少需保留一个敏感级别', 'warning');
      return;
    }
    setLevels((prev) =>
      prev.filter((l) => l.id !== item.id).map((l, idx) => ({ ...l, priority: idx + 1 }))
    );
    recordAudit('分级管理', '删除敏感级别', item.name);
    pushToast(`已删除「${item.name}」`, 'info');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索分级名称、判定特征或典型数据..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-sky-500"
          />
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          新增敏感分级
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-3 px-4 w-20">优先级</th>
                <th className="py-3 px-4">敏感级别</th>
                <th className="py-3 px-4">判定特征</th>
                <th className="py-3 px-4">典型数据</th>
                <th className="py-3 px-4">管控基调</th>
                <th className="py-3 px-4 text-right">命中字段数</th>
                <th className="py-3 px-4 text-right w-44">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-700 tabular-nums">
                    #{item.priority}
                  </td>
                  <td className="py-3 px-4">
                    <LevelBadge level={item.name} />
                  </td>
                  <td className="py-3 px-4 text-slate-700 max-w-xs">{item.feature}</td>
                  <td className="py-3 px-4 text-slate-500 max-w-xs">{item.typicalData}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                      {item.controlTone}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                    {item.fieldCount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => moveLevel(idx, -1)}
                        disabled={idx === 0}
                        title="上移"
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveLevel(idx, 1)}
                        disabled={idx === filtered.length - 1}
                        title="下移"
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setIsNew(false);
                          setEditing({ ...item });
                        }}
                        title="编辑"
                        className="p-1.5 rounded hover:bg-sky-50 text-sky-600"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteLevel(item)}
                        title="删除"
                        className="p-1.5 rounded hover:bg-rose-50 text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={saveLevel}
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {isNew ? '新增敏感分级' : '编辑敏感分级'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 rounded hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">分级名称 *</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">分级编码</label>
                <input
                  value={editing.code}
                  onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">判定特征 *</label>
              <input
                required
                value={editing.feature}
                onChange={(e) => setEditing({ ...editing, feature: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">典型数据示例</label>
              <input
                value={editing.typicalData}
                onChange={(e) => setEditing({ ...editing, typicalData: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">管控基调</label>
              <input
                value={editing.controlTone}
                onChange={(e) => setEditing({ ...editing, controlTone: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700"
              >
                保存配置
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   #2 分类管理 (category-tree) - 左侧树形 + 右键菜单 + 右侧同步列表
   ========================================================= */
function flattenCategories(
  nodes: CategoryNode[],
  parentName = '根节点'
): Array<CategoryNode & { parentName: string }> {
  const out: Array<CategoryNode & { parentName: string }> = [];
  for (const n of nodes) {
    out.push({ ...n, parentName });
    if (n.children) {
      out.push(...flattenCategories(n.children, n.name));
    }
  }
  return out;
}

export const CategoryTreeView: React.FC<FlagshipProps> = () => {
  const { categories, setCategories, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [selectedId, setSelectedId] = useState<string>('cat-1');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['cat-1', 'cat-2', 'cat-3']));
  const [ctxMenu, setCtxMenu] = useState<{
    x: number;
    y: number;
    node: CategoryNode;
  } | null>(null);
  const [modalMode, setModalMode] = useState<{
    type: 'add' | 'edit';
    targetNode: CategoryNode | null;
    name: string;
    code: string;
    ownerDept: string;
    description: string;
  } | null>(null);

  const flatList = useMemo(() => flattenCategories(categories), [categories]);
  const selectedNode = flatList.find((c) => c.id === selectedId) ?? flatList[0];

  const displayRows = useMemo(() => {
    if (!selectedNode) return flatList;
    const directChildren = flatList.filter((c) => c.parentId === selectedNode.id);
    return directChildren.length > 0 ? [selectedNode, ...directChildren] : [selectedNode];
  }, [flatList, selectedNode]);

  const addChildNode = (parent: CategoryNode | null, draft: Omit<CategoryNode, 'id' | 'parentId'>) => {
    const newNode: CategoryNode = {
      id: `cat-${Date.now()}`,
      parentId: parent ? parent.id : null,
      ...draft,
    };
    if (!parent) {
      setCategories((prev) => [...prev, newNode]);
    } else {
      const insertRec = (list: CategoryNode[]): CategoryNode[] =>
        list.map((n) =>
          n.id === parent.id
            ? { ...n, children: [...(n.children ?? []), newNode] }
            : n.children
            ? { ...n, children: insertRec(n.children) }
            : n
        );
      setCategories(insertRec);
      setExpanded((prev) => new Set(prev).add(parent.id));
    }
    recordAudit('分类管理', '新增数据分类节点', newNode.name);
    pushToast(`已添加分类「${newNode.name}」`, 'success');
  };

  const updateNode = (id: string, patch: Partial<CategoryNode>) => {
    const updRec = (list: CategoryNode[]): CategoryNode[] =>
      list.map((n) =>
        n.id === id
          ? { ...n, ...patch }
          : n.children
          ? { ...n, children: updRec(n.children) }
          : n
      );
    setCategories(updRec);
    recordAudit('分类管理', '编辑分类节点', patch.name || id);
    pushToast('分类节点已更新', 'success');
  };

  const deleteNode = (node: CategoryNode) => {
    const delRec = (list: CategoryNode[]): CategoryNode[] =>
      list
        .filter((n) => n.id !== node.id)
        .map((n) => (n.children ? { ...n, children: delRec(n.children) } : n));
    setCategories(delRec);
    recordAudit('分类管理', '删除分类节点', node.name);
    pushToast(`已删除分类「${node.name}」`, 'info');
  };

  const renderTree = (nodes: CategoryNode[], depth = 0) =>
    nodes.map((node) => {
      const hasChildren = (node.children?.length ?? 0) > 0;
      const isOpen = expanded.has(node.id);
      const isSelected = node.id === selectedId;
      return (
        <div key={node.id}>
          <div
            onClick={() => {
              setSelectedId(node.id);
              setCtxMenu(null);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              setSelectedId(node.id);
              setCtxMenu({ x: e.clientX, y: e.clientY, node });
            }}
            style={{ paddingLeft: `${10 + depth * 16}px` }}
            className={`flex items-center gap-1.5 py-2 pr-2 rounded-lg text-xs cursor-pointer select-none transition-colors ${
              isSelected
                ? 'bg-sky-50 text-sky-700 font-semibold border border-sky-200/80'
                : 'text-slate-700 hover:bg-slate-100/80'
            }`}
          >
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded((prev) => {
                    const next = new Set(prev);
                    if (next.has(node.id)) next.delete(node.id);
                    else next.add(node.id);
                    return next;
                  });
                }}
                className="p-0.5 text-slate-400 hover:text-slate-700"
              >
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
            ) : (
              <span className="w-4" />
            )}
            <FolderTree className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span className="truncate flex-1">{node.name}</span>
            <span className="text-[10px] font-mono text-slate-400">{node.code}</span>
          </div>
          {hasChildren && isOpen && <div>{renderTree(node.children!, depth + 1)}</div>}
        </div>
      );
    });

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-4"
      onClick={() => ctxMenu && setCtxMenu(null)}
    >
      {/* Left Tree Panel */}
      <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-4 flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">数据分类体系树</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">在节点上点击鼠标右键可新增 / 编辑 / 删除</p>
          </div>
          <button
            onClick={() =>
              setModalMode({
                type: 'add',
                targetNode: null,
                name: '',
                code: 'CAT-NEW',
                ownerDept: '数据安全管理部',
                description: '',
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
          >
            <Plus className="w-3.5 h-3.5" />
            根分类
          </button>
        </div>
        <div className="mt-3 space-y-1 flex-1">{renderTree(categories)}</div>
      </div>

      {/* Right Sync Table */}
      <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 p-4 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              分类详情与下级目录 · {selectedNode?.name}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              左侧选中节点后右侧实时同步展示分类名称、上级归属及业务描述
            </p>
          </div>
          {selectedNode && (
            <button
              onClick={() =>
                setModalMode({
                  type: 'add',
                  targetNode: selectedNode,
                  name: '',
                  code: `${selectedNode.code}-SUB`,
                  ownerDept: selectedNode.ownerDept,
                  description: '',
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-700 text-xs font-medium hover:bg-sky-100"
            >
              <Plus className="w-3.5 h-3.5" />
              添加子分类
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="py-2.5 px-3">分类编码</th>
                <th className="py-2.5 px-3">分类名称</th>
                <th className="py-2.5 px-3">上级归属</th>
                <th className="py-2.5 px-3">责任部门</th>
                <th className="py-2.5 px-3">描述信息</th>
                <th className="py-2.5 px-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-3 font-mono text-slate-600">{row.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{row.name}</td>
                  <td className="py-2.5 px-3 text-slate-500">{row.parentName}</td>
                  <td className="py-2.5 px-3 text-slate-600">{row.ownerDept}</td>
                  <td className="py-2.5 px-3 text-slate-500 max-w-xs">{row.description}</td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      onClick={() =>
                        setModalMode({
                          type: 'edit',
                          targetNode: row,
                          name: row.name,
                          code: row.code,
                          ownerDept: row.ownerDept,
                          description: row.description,
                        })
                      }
                      className="p-1.5 rounded text-sky-600 hover:bg-sky-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteNode(row)}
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

      {/* Context Menu */}
      {ctxMenu && (
        <div
          style={{ left: ctxMenu.x, top: ctxMenu.y }}
          className="fixed z-50 w-44 rounded-xl border border-slate-200 bg-white shadow-xl py-1.5 text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              const target = ctxMenu.node;
              setCtxMenu(null);
              setModalMode({
                type: 'add',
                targetNode: target,
                name: '',
                code: `${target.code}-01`,
                ownerDept: target.ownerDept,
                description: '',
              });
            }}
            className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700"
          >
            <Plus className="w-3.5 h-3.5 text-sky-600" />
            新增下级分类
          </button>
          <button
            onClick={() => {
              const target = ctxMenu.node;
              setCtxMenu(null);
              setModalMode({
                type: 'edit',
                targetNode: target,
                name: target.name,
                code: target.code,
                ownerDept: target.ownerDept,
                description: target.description,
              });
            }}
            className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-600" />
            编辑当前分类
          </button>
          <button
            onClick={() => {
              const target = ctxMenu.node;
              setCtxMenu(null);
              deleteNode(target);
            }}
            className="w-full px-3 py-2 text-left hover:bg-rose-50 flex items-center gap-2 text-rose-600"
          >
            <Trash2 className="w-3.5 h-3.5" />
            删除此节点
          </button>
        </div>
      )}

      {/* Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!modalMode.name.trim()) return;
              if (modalMode.type === 'add') {
                addChildNode(modalMode.targetNode, {
                  name: modalMode.name,
                  code: modalMode.code,
                  ownerDept: modalMode.ownerDept,
                  description: modalMode.description,
                });
              } else if (modalMode.targetNode) {
                updateNode(modalMode.targetNode.id, {
                  name: modalMode.name,
                  code: modalMode.code,
                  ownerDept: modalMode.ownerDept,
                  description: modalMode.description,
                });
              }
              setModalMode(null);
            }}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">
              {modalMode.type === 'add'
                ? `新增分类（上级：${modalMode.targetNode?.name ?? '根节点'}）`
                : '编辑分类节点'}
            </h3>
            <div>
              <label className="block font-medium text-slate-700 mb-1">分类名称 *</label>
              <input
                required
                value={modalMode.name}
                onChange={(e) => setModalMode({ ...modalMode, name: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">层级编码</label>
                <input
                  value={modalMode.code}
                  onChange={(e) => setModalMode({ ...modalMode, code: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">责任部门</label>
                <input
                  value={modalMode.ownerDept}
                  onChange={(e) => setModalMode({ ...modalMode, ownerDept: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">分类描述</label>
              <textarea
                rows={3}
                value={modalMode.description}
                onChange={(e) => setModalMode({ ...modalMode, description: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-200"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-slate-600"
              >
                取消
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium"
              >
                确认保存
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   #3 敏感词定义 (sensitive-word)
   ========================================================= */
const STD_LIBRARY_WORDS: Array<Omit<SensitiveWordRule, 'id' | 'hitCount' | 'updatedAt'>> = [
  {
    word: '护照号码（GB/T 35273）',
    matchType: '正则表达式',
    targetScope: '业务数据',
    pattern: '^[EKPGDS]\\d{8}$',
    level: 'L4 核心',
    category: '个人身份标识',
    status: '已启用',
    source: '国家标准库',
  },
  {
    word: '车牌号码（含新能源）',
    matchType: '正则表达式',
    targetScope: '业务数据',
    pattern: '^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼][A-Z][A-HJ-NP-Z0-9]{5,6}$',
    level: 'L3 敏感',
    category: '个人身份标识',
    status: '已启用',
    source: '行业规范库',
  },
  {
    word: 'IPV4 / 终端网络地址',
    matchType: '正则表达式',
    targetScope: '全范围',
    pattern: '^(?:\\d{1,3}\\.){3}\\d{1,3}$',
    level: 'L2 内部',
    category: '经营信息',
    status: '已启用',
    source: '行业规范库',
  },
];

export const SensitiveWordView: React.FC<FlagshipProps> = () => {
  const { sensitiveWords, setSensitiveWords, levels, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [kw, setKw] = useState('');
  const [levelFilter, setLevelFilter] = useState('全部');
  const [testingRule, setTestingRule] = useState<SensitiveWordRule | null>(null);
  const [testInput, setTestInput] = useState('11010119900315281X');
  const [testResult, setTestResult] = useState<{ matched: boolean; detail: string } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showStdLib, setShowStdLib] = useState(false);
  const [selectedStd, setSelectedStd] = useState<Set<number>>(new Set([0, 1]));

  const [draft, setDraft] = useState({
    word: '',
    matchType: '正则表达式' as '关键词' | '正则表达式',
    targetScope: '全范围' as SensitiveWordRule['targetScope'],
    pattern: '',
    level: 'L3 敏感',
    category: '个人联系方式',
  });

  const filtered = useMemo(() => {
    const q = kw.trim().toLowerCase();
    return sensitiveWords.filter((w) => {
      if (levelFilter !== '全部' && w.level !== levelFilter) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.pattern.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q)
      );
    });
  }, [sensitiveWords, kw, levelFilter]);

  const runRuleTest = (rule: SensitiveWordRule, sample: string) => {
    if (rule.matchType === '正则表达式') {
      try {
        const rx = new RegExp(rule.pattern);
        const ok = rx.test(sample.trim());
        setTestResult({
          matched: ok,
          detail: ok
            ? `正则命中成功！匹配表达式：/${rule.pattern}/，判定分级「${rule.level}」`
            : `未命中正则规则 /${rule.pattern}/`,
        });
      } catch {
        setTestResult({ matched: false, detail: '正则表达式语法错误，请修正后重测' });
      }
    } else {
      const kws = rule.pattern.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      const hit = kws.find((k) => sample.toLowerCase().includes(k));
      setTestResult({
        matched: Boolean(hit),
        detail: hit ? `关键词「${hit}」匹配成功！` : '样例中未包含规则关键词',
      });
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.word.trim() || !draft.pattern.trim()) return;
    const item: SensitiveWordRule = {
      id: `sw-${Date.now()}`,
      ...draft,
      status: '已启用',
      hitCount: 0,
      source: '自定义',
      updatedAt: '2026-12-17 14:10',
    };
    setSensitiveWords((prev) => [item, ...prev]);
    recordAudit('敏感词定义', '新增识别规则', item.word);
    pushToast(`已发布敏感词规则「${item.word}」`, 'success');
    setShowCreate(false);
    setDraft({
      word: '',
      matchType: '正则表达式',
      targetScope: '全范围',
      pattern: '',
      level: 'L3 敏感',
      category: '个人联系方式',
    });
  };

  const importStdLib = () => {
    const toAdd = Array.from(selectedStd).map((idx) => ({
      ...STD_LIBRARY_WORDS[idx],
      id: `sw-std-${Date.now()}-${idx}`,
      hitCount: Math.floor(Math.random() * 40 + 10),
      updatedAt: '2026-12-17 14:12',
    }));
    setSensitiveWords((prev) => [...toAdd, ...prev]);
    recordAudit('敏感词定义', '引入标准敏感词库', `批量导入 ${toAdd.length} 条规则`);
    pushToast(`已从标准库成功引入 ${toAdd.length} 条识别规则`, 'success');
    setShowStdLib(false);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={kw}
              onChange={(e) => setKw(e.target.value)}
              placeholder="搜索敏感词、表达式或分类..."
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
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowStdLib(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <BookDown className="w-4 h-4 text-sky-600" />
            从标准库批量引入
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium"
          >
            <Plus className="w-4 h-4" />
            新建识别规则
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="py-3 px-4">敏感词名称</th>
                <th className="py-3 px-4">匹配方式</th>
                <th className="py-3 px-4">作用对象</th>
                <th className="py-3 px-4">规则表达式 / 关键词</th>
                <th className="py-3 px-4">分类 / 分级</th>
                <th className="py-3 px-4 text-right">命中字段</th>
                <th className="py-3 px-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((rule) => (
                <tr key={rule.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{rule.word}</div>
                    <div className="text-[11px] text-slate-400">{rule.source}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {rule.matchType}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{rule.targetScope}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-600 max-w-xs truncate">
                    {rule.pattern}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-600">{rule.category}</span>
                      <LevelBadge level={rule.level} />
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{rule.hitCount}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => {
                        setTestingRule(rule);
                        const sample =
                          rule.word.includes('手机')
                            ? '13810924567'
                            : rule.word.includes('邮箱')
                            ? 'zhangwei@corp.cn'
                            : '11010119900315281X';
                        setTestInput(sample);
                        runRuleTest(rule, sample);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-50 text-sky-700 hover:bg-sky-100 font-medium mr-1"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      规则测试
                    </button>
                    <button
                      onClick={() => {
                        setSensitiveWords((prev) => prev.filter((x) => x.id !== rule.id));
                        pushToast(`已删除规则「${rule.word}」`, 'info');
                      }}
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

      {/* Rule Testing Modal */}
      {testingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">敏感词规则测试 · {testingRule.word}</h3>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">{testingRule.pattern}</p>
              </div>
              <button onClick={() => setTestingRule(null)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">输入待校验字段名或样例数据</label>
              <div className="flex gap-2">
                <input
                  value={testInput}
                  onChange={(e) => setTestInput(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
                <button
                  type="button"
                  onClick={() => runRuleTest(testingRule, testInput)}
                  className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700"
                >
                  执行测试
                </button>
              </div>
            </div>
            {testResult && (
              <div
                className={`p-3.5 rounded-xl border ${
                  testResult.matched
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                <div className="font-semibold">
                  {testResult.matched ? '验证结论：命中敏感特征' : '验证结论：未命中'}
                </div>
                <p className="mt-1 font-mono text-[11px]">{testResult.detail}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-3.5 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">新建敏感词识别规则</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">规则名称 *</label>
                <input
                  required
                  value={draft.word}
                  onChange={(e) => setDraft({ ...draft, word: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">匹配方式</label>
                <select
                  value={draft.matchType}
                  onChange={(e) =>
                    setDraft({ ...draft, matchType: e.target.value as '关键词' | '正则表达式' })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="正则表达式">正则表达式</option>
                  <option value="关键词">关键词</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">匹配目标</label>
                <select
                  value={draft.targetScope}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      targetScope: e.target.value as SensitiveWordRule['targetScope'],
                    })
                  }
                  className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="全范围">全范围</option>
                  <option value="字段英文名">字段英文名</option>
                  <option value="字段中文名">字段中文名</option>
                  <option value="业务数据">业务数据</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">所属分类</label>
                <input
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">敏感级别</label>
                <select
                  value={draft.level}
                  onChange={(e) => setDraft({ ...draft, level: e.target.value })}
                  className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-white"
                >
                  {levels.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                表达式 / 关键词列表 *
              </label>
              <textarea
                required
                rows={3}
                value={draft.pattern}
                onChange={(e) => setDraft({ ...draft, pattern: e.target.value })}
                placeholder="如 ^1[3-9]\d{9}$ 或逗号分隔关键词"
                className="w-full p-2.5 rounded-lg border border-slate-200 font-mono"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-slate-600"
              >
                取消
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium"
              >
                提交发布
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Standard Library Import Drawer/Modal */}
      {showStdLib && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">外部基础标准敏感词库引入</h3>
              <button onClick={() => setShowStdLib(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {STD_LIBRARY_WORDS.map((item, idx) => (
                <label
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedStd.has(idx)}
                    onChange={() =>
                      setSelectedStd((prev) => {
                        const n = new Set(prev);
                        if (n.has(idx)) n.delete(idx);
                        else n.add(idx);
                        return n;
                      })
                    }
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{item.word}</span>
                      <LevelBadge level={item.level} />
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 mt-1">{item.pattern}</div>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowStdLib(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-slate-600"
              >
                取消
              </button>
              <button
                onClick={importStdLib}
                className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium"
              >
                批量引入 ({selectedStd.size} 项)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   #4 敏感识别任务管理列表 (scan-task-list)
   ========================================================= */
export const ScanTaskListView: React.FC<FlagshipProps> = ({ onNavigate }) => {
  const { scanTasks, setScanTasks, setScanRuns, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [kw, setKw] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');

  const filtered = scanTasks.filter((t) => {
    if (statusFilter !== '全部' && t.status !== statusFilter) return false;
    if (!kw.trim()) return true;
    return t.name.includes(kw) || t.partition.includes(kw) || t.dataSource.includes(kw);
  });

  const runTaskNow = (task: ScanTask) => {
    if (task.status === '已冻结') {
      pushToast('该任务已冻结，请先解冻后再运行', 'warning');
      return;
    }
    setScanTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: '运行中', lastRunAt: '2026-12-17 14:15:00' } : t))
    );
    const runId = `RUN-20261217-${Math.floor(10 + Math.random() * 89)}`;
    setScanRuns((prev) => [
      {
        id: runId,
        taskId: task.id,
        taskName: task.name,
        status: '运行中',
        startTime: '2026-12-17 14:15:00',
        endTime: '-',
        duration: '0m 08s',
        scannedTables: 12,
        hitCount: 18,
        progress: 35,
      },
      ...prev,
    ]);
    recordAudit('敏感识别任务管理', '手动触发扫描任务', task.name);
    pushToast(`已启动任务「${task.name}」`, 'success', `运行实例 ${runId}`);
  };

  const cloneTask = (task: ScanTask) => {
    const cloned: ScanTask = {
      ...task,
      id: `TASK-2026-${Math.floor(100 + Math.random() * 899)}`,
      name: `${task.name} (副本)`,
      status: '待执行',
    };
    setScanTasks((prev) => [cloned, ...prev]);
    recordAudit('敏感识别任务管理', '克隆扫描任务', cloned.name);
    pushToast(`已克隆任务「${cloned.name}」`, 'success');
  };

  const toggleFreeze = (task: ScanTask) => {
    const nextStatus = task.status === '已冻结' ? '待执行' : '已冻结';
    setScanTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    pushToast(`任务「${task.name}」已${nextStatus === '已冻结' ? '冻结' : '解冻'}`, 'info');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={kw}
              onChange={(e) => setKw(e.target.value)}
              placeholder="检索任务名称、分区或数据源..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="全部">全部状态</option>
            <option value="运行中">运行中</option>
            <option value="待执行">待执行</option>
            <option value="已完成">已完成</option>
            <option value="已冻结">已冻结</option>
          </select>
        </div>
        <button
          onClick={() => {
            const f = FEATURE_BY_SEQ.get(5);
            if (f) onNavigate(f);
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          新建识别任务（五步向导）
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="py-3 px-4">任务名称 / 数据源</th>
                <th className="py-3 px-4">数据分区</th>
                <th className="py-3 px-4 text-right">关联敏感词</th>
                <th className="py-3 px-4">扫描范围与调度</th>
                <th className="py-3 px-4">当前状态</th>
                <th className="py-3 px-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((task) => (
                <tr key={task.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{task.name}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {task.id} · {task.dataSource}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{task.partition}</td>
                  <td className="py-3 px-4 text-right font-mono">{task.wordCount} 条</td>
                  <td className="py-3 px-4">
                    <div className="text-slate-700">{task.scanScope}</div>
                    <div className="text-[11px] text-slate-400">
                      {task.scheduleType} ({task.cronExpr})
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => runTaskNow(task)}
                      title="手动运行"
                      className="p-1.5 rounded text-emerald-600 hover:bg-emerald-50"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => cloneTask(task)}
                      title="克隆任务"
                      className="p-1.5 rounded text-sky-600 hover:bg-sky-50"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleFreeze(task)}
                      title={task.status === '已冻结' ? '解冻' : '冻结'}
                      className="p-1.5 rounded text-amber-600 hover:bg-amber-50"
                    >
                      <Snowflake className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setScanTasks((prev) => prev.filter((x) => x.id !== task.id));
                        pushToast(`已删除任务「${task.name}」`, 'info');
                      }}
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
    </div>
  );
};

/* =========================================================
   #5 新建识别任务五步向导 (scan-task-wizard)
   ========================================================= */
export const ScanTaskWizardView: React.FC<FlagshipProps> = ({ onNavigate }) => {
  const { sensitiveWords, setScanTasks, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('医保结算库专项敏感字段扫描');
  const [partition, setPartition] = useState('核心生产分区-A');
  const [dataSource, setDataSource] = useState('prod_core_mysql_01');
  const [selectedWordIds, setSelectedWordIds] = useState<Set<string>>(
    () => new Set(sensitiveWords.slice(0, 4).map((w) => w.id))
  );
  const [scanScope, setScanScope] = useState<ScanTask['scanScope']>('初次全库+周期增量');
  const [scheduleType, setScheduleType] = useState<ScanTask['scheduleType']>('周期调度');
  const [cronExpr, setCronExpr] = useState('0 2 * * *');
  const [retryCount, setRetryCount] = useState(3);

  const steps = [
    '1. 设定基础信息',
    '2. 选择分级/分类敏感词',
    '3. 指定扫描范围',
    '4. 设置运行周期与重跑策略',
    '5. 配置确认与创建',
  ];

  const handleSubmit = () => {
    const task: ScanTask = {
      id: `TASK-2026-${Math.floor(100 + Math.random() * 899)}`,
      name: name || '新建敏感识别任务',
      partition,
      dataSource,
      wordCount: selectedWordIds.size,
      scanScope,
      scheduleType,
      cronExpr: scheduleType === '手动执行' ? '-' : cronExpr,
      status: '待执行',
      lastRunAt: '-',
      hitFields: 0,
    };
    setScanTasks((prev) => [task, ...prev]);
    recordAudit('新建识别任务', '创建五步扫描任务', task.name);
    pushToast(`已创建识别任务「${task.name}」`, 'success');
    const listFeature = FEATURE_BY_SEQ.get(4);
    if (listFeature) onNavigate(listFeature);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-6">
      {/* 5-step header */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
        {steps.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(num)}
              className={`px-3 py-2.5 rounded-xl border text-left text-xs transition-all ${
                active
                  ? 'border-sky-500 bg-sky-50 text-sky-900 font-semibold'
                  : done
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                  : 'border-slate-200 bg-slate-50/60 text-slate-500'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Step body */}
      <div className="p-5 rounded-xl border border-slate-200/80 bg-slate-50/40 min-h-[260px] text-xs">
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
            <div className="md:col-span-2">
              <label className="block font-medium text-slate-700 mb-1">任务名称 *</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">所属数据分区</label>
              <select
                value={partition}
                onChange={(e) => setPartition(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
              >
                <option>核心生产分区-A</option>
                <option>财务结算分区-B</option>
                <option>业务分析分区-C</option>
                <option>归档存储分区-D</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">目标数据源</label>
              <select
                value={dataSource}
                onChange={(e) => setDataSource(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono"
              >
                <option>prod_core_mysql_01</option>
                <option>fin_settle_pg_02</option>
                <option>crm_oracle_19c</option>
                <option>archive_dm8_01</option>
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="font-semibold text-slate-800">
              勾选需要纳入本次扫描的敏感词规则（已选 {selectedWordIds.size} 条）
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {sensitiveWords.map((w) => (
                <label
                  key={w.id}
                  className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-white cursor-pointer hover:border-sky-300"
                >
                  <input
                    type="checkbox"
                    checked={selectedWordIds.has(w.id)}
                    onChange={() =>
                      setSelectedWordIds((prev) => {
                        const n = new Set(prev);
                        if (n.has(w.id)) n.delete(w.id);
                        else n.add(w.id);
                        return n;
                      })
                    }
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-slate-900">{w.word}</div>
                    <div className="text-[11px] text-slate-400 truncate">{w.category}</div>
                  </div>
                  <LevelBadge level={w.level} />
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3 max-w-2xl">
            <div className="font-semibold text-slate-800">选择扫描粒度与范围</div>
            {(['全库扫描', '初次全库+周期增量', '精准扫描'] as const).map((mode) => (
              <label
                key={mode}
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${
                  scanScope === mode
                    ? 'border-sky-500 bg-sky-50/70'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  checked={scanScope === mode}
                  onChange={() => setScanScope(mode)}
                  className="mt-0.5"
                />
                <div>
                  <div className="font-semibold text-slate-900">{mode}</div>
                  <div className="text-slate-500 mt-0.5">
                    {mode === '全库扫描'
                      ? '遍历数据源内全部业务表与字段，适合初次接入基线建账'
                      : mode === '初次全库+周期增量'
                      ? '首次全量摸底后仅扫描新增/变更表结构与增量数据，降低源库压力'
                      : '仅针对指定核心Schema与高风险表进行精细抽样核查'}
                  </div>
                </div>
              </label>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl">
            <div>
              <label className="block font-medium text-slate-700 mb-1">调度方式</label>
              <select
                value={scheduleType}
                onChange={(e) => setScheduleType(e.target.value as ScanTask['scheduleType'])}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
              >
                <option value="手动执行">手动执行</option>
                <option value="周期调度">周期调度</option>
                <option value="失败自动重跑">失败自动重跑</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Cron 调度周期</label>
              <input
                value={cronExpr}
                disabled={scheduleType === '手动执行'}
                onChange={(e) => setCronExpr(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">失败自动重试次数</label>
              <input
                type="number"
                min={0}
                max={5}
                value={retryCount}
                onChange={(e) => setRetryCount(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono"
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>五步向导配置校验通过，确认信息如下：</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 p-4 rounded-xl bg-white border border-slate-200">
              <div><span className="text-slate-400">任务名称：</span><span className="font-semibold">{name}</span></div>
              <div><span className="text-slate-400">数据源：</span><span className="font-mono">{dataSource}</span></div>
              <div><span className="text-slate-400">数据分区：</span><span>{partition}</span></div>
              <div><span className="text-slate-400">关联敏感词：</span><span className="font-mono">{selectedWordIds.size} 条</span></div>
              <div><span className="text-slate-400">扫描范围：</span><span>{scanScope}</span></div>
              <div><span className="text-slate-400">调度策略：</span><span>{scheduleType} ({cronExpr})</span></div>
            </div>
          </div>
        )}
      </div>

      {/* Footer navigation */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => s - 1)}
          className="h-9 px-4 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 disabled:opacity-40"
        >
          上一步
        </button>
        {step < 5 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="h-9 px-5 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
          >
            下一步
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="h-9 px-5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
          >
            确认创建任务
          </button>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   #6 敏感数据识别管理列表 (scan-run-list)
   ========================================================= */
export const ScanRunListView: React.FC<FlagshipProps> = ({ onNavigate }) => {
  const { scanRuns, setScanRuns, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [runIdFilter, setRunIdFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filtered = scanRuns.filter((r) => {
    if (statusFilter !== '全部' && r.status !== statusFilter) return false;
    if (!runIdFilter.trim()) return true;
    return r.id.includes(runIdFilter) || r.taskName.includes(runIdFilter);
  });

  const batchTerminate = () => {
    if (selectedIds.size === 0) return;
    setScanRuns((prev) =>
      prev.map((r) => (selectedIds.has(r.id) ? { ...r, status: '已终止' } : r))
    );
    recordAudit('敏感数据识别管理列表', '批量终止扫描实例', `${selectedIds.size} 个实例`);
    pushToast(`已终止选中的 ${selectedIds.size} 个运行实例`, 'warning');
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={runIdFilter}
            onChange={(e) => setRunIdFilter(e.target.value)}
            placeholder="任务实例ID / 任务名称..."
            className="h-9 px-3 w-64 rounded-lg border border-slate-200 text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="全部">全部状态</option>
            <option value="运行中">运行中</option>
            <option value="成功">成功</option>
            <option value="失败">失败</option>
            <option value="已终止">已终止</option>
          </select>
        </div>
        <button
          onClick={batchTerminate}
          disabled={selectedIds.size === 0}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-rose-600 text-white text-xs font-medium disabled:opacity-40"
        >
          <Square className="w-3.5 h-3.5" />
          批量终止 ({selectedIds.size})
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <th className="py-3 px-4 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.size > 0 && selectedIds.size === filtered.length}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? new Set(filtered.map((r) => r.id)) : new Set())
                  }
                />
              </th>
              <th className="py-3 px-4">实例ID / 任务名称</th>
              <th className="py-3 px-4">状态与进度</th>
              <th className="py-3 px-4">开始 / 结束时间</th>
              <th className="py-3 px-4">耗时</th>
              <th className="py-3 px-4 text-right">命中字段</th>
              <th className="py-3 px-4 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((run) => (
              <tr key={run.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(run.id)}
                    onChange={() =>
                      setSelectedIds((prev) => {
                        const n = new Set(prev);
                        if (n.has(run.id)) n.delete(run.id);
                        else n.add(run.id);
                        return n;
                      })
                    }
                  />
                </td>
                <td className="py-3 px-4">
                  <div className="font-mono font-semibold text-slate-900">{run.id}</div>
                  <div className="text-slate-500">{run.taskName}</div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={run.status} />
                    <span className="font-mono text-[11px] text-slate-500">{run.progress}%</span>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                  <div>起：{run.startTime}</div>
                  <div>止：{run.endTime}</div>
                </td>
                <td className="py-3 px-4 font-mono text-slate-700">{run.duration}</td>
                <td className="py-3 px-4 text-right font-mono font-semibold text-sky-700">
                  {run.hitCount}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    onClick={() => {
                      const next = run.status === '运行中' ? '已终止' : '运行中';
                      setScanRuns((prev) =>
                        prev.map((x) => (x.id === run.id ? { ...x, status: next } : x))
                      );
                      pushToast(`实例 ${run.id} 已切换为「${next}」`, 'info');
                    }}
                    className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 mr-1.5"
                  >
                    {run.status === '运行中' ? '终止' : '重跑'}
                  </button>
                  <button
                    onClick={() => {
                      const detail = FEATURE_BY_SEQ.get(7);
                      if (detail) onNavigate(detail);
                    }}
                    className="px-2.5 py-1 rounded bg-sky-50 text-sky-700 hover:bg-sky-100 font-medium"
                  >
                    查看运行明细
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* =========================================================
   #7 运行明细 (scan-run-detail) -> 一键批量加入敏感库
   ========================================================= */
export const ScanRunDetailView: React.FC<FlagshipProps> = () => {
  const { scanHits, setScanHits, setSensitiveAssets, levels, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [levelFilter, setLevelFilter] = useState('全部分级');
  const [catFilter, setCatFilter] = useState('全部分类');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const categories = Array.from(new Set(scanHits.map((h) => h.category)));
  const filtered = scanHits.filter((h) => {
    if (levelFilter !== '全部分级' && h.level !== levelFilter) return false;
    if (catFilter !== '全部分类' && h.category !== catFilter) return false;
    return true;
  });

  const batchAddToSensitiveDb = () => {
    const targets = filtered.filter((h) => selectedIds.has(h.id) && !h.addedToDb);
    if (targets.length === 0) {
      pushToast('请勾选尚未入库的命中字段', 'warning');
      return;
    }
    setSensitiveAssets((prev) => [
      ...targets.map((h, i) => ({
        id: `AST-${Date.now()}-${i}`,
        dataSource: h.partition,
        tableName: h.tableName,
        fieldName: h.fieldName,
        fieldComment: h.fieldComment,
        sampleData: h.sampleData.slice(0, 4) + '****' + h.sampleData.slice(-2),
        category: h.category,
        level: h.level,
        tags: ['扫描自动入库'],
        maskAlgo: h.level.includes('L4') ? '保留前4后2遮盖' : '保留前3后4遮盖',
        owner: '待认领',
        reviewStatus: '待复核' as const,
        updatedAt: '2026-12-17 14:20',
      })),
      ...prev,
    ]);
    setScanHits((prev) =>
      prev.map((h) => (selectedIds.has(h.id) ? { ...h, addedToDb: true } : h))
    );
    recordAudit('运行明细', '批量加入敏感库', `入库 ${targets.length} 个敏感字段`);
    pushToast(`已成功将 ${targets.length} 个字段批量加入敏感数据库`, 'success');
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option>全部分级</option>
            {levels.map((l) => (
              <option key={l.id}>{l.name}</option>
            ))}
          </select>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option>全部分类</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <button
          onClick={batchAddToSensitiveDb}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium"
        >
          <DatabaseZap className="w-4 h-4" />
          批量加入敏感库 ({selectedIds.size})
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <th className="py-3 px-4 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.size > 0 && selectedIds.size === filtered.length}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? new Set(filtered.map((h) => h.id)) : new Set())
                  }
                />
              </th>
              <th className="py-3 px-4">数据分区 / 表名</th>
              <th className="py-3 px-4">字段名 / 注释</th>
              <th className="py-3 px-4">样例数据</th>
              <th className="py-3 px-4">敏感分类</th>
              <th className="py-3 px-4">敏感分级</th>
              <th className="py-3 px-4">入库状态</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((hit) => (
              <tr key={hit.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(hit.id)}
                    onChange={() =>
                      setSelectedIds((prev) => {
                        const n = new Set(prev);
                        if (n.has(hit.id)) n.delete(hit.id);
                        else n.add(hit.id);
                        return n;
                      })
                    }
                  />
                </td>
                <td className="py-3 px-4">
                  <div className="font-mono font-semibold text-slate-900">{hit.tableName}</div>
                  <div className="text-[11px] text-slate-400">{hit.partition}</div>
                </td>
                <td className="py-3 px-4">
                  <div className="font-mono text-sky-700 font-medium">{hit.fieldName}</div>
                  <div className="text-[11px] text-slate-500">{hit.fieldComment}</div>
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-700">{hit.sampleData}</td>
                <td className="py-3 px-4 text-slate-700">{hit.category}</td>
                <td className="py-3 px-4">
                  <LevelBadge level={hit.level} />
                </td>
                <td className="py-3 px-4">
                  <StatusBadge status={hit.addedToDb ? '已入敏感库' : '待加入'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* =========================================================
   #8 敏感数据库管理 (sensitive-db)
   ========================================================= */
export const SensitiveDbView: React.FC<FlagshipProps> = () => {
  const { sensitiveAssets, setSensitiveAssets, levels, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [kw, setKw] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchLevel, setBatchLevel] = useState('L4 核心');
  const [batchTag, setBatchTag] = useState('核心管控');

  const filtered = sensitiveAssets.filter((a) => {
    if (!kw.trim()) return true;
    const q = kw.toLowerCase();
    return (
      a.tableName.toLowerCase().includes(q) ||
      a.fieldName.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.owner.toLowerCase().includes(q)
    );
  });

  const applyBatchLevel = () => {
    if (selectedIds.size === 0) return;
    setSensitiveAssets((prev) =>
      prev.map((a) => (selectedIds.has(a.id) ? { ...a, level: batchLevel, reviewStatus: '已确认' } : a))
    );
    recordAudit('敏感数据库管理', '批量修改敏感分级', `${selectedIds.size} 个字段 -> ${batchLevel}`);
    pushToast(`已批量调整 ${selectedIds.size} 个字段分级为「${batchLevel}」`, 'success');
  };

  const applyBatchTag = () => {
    if (selectedIds.size === 0 || !batchTag.trim()) return;
    setSensitiveAssets((prev) =>
      prev.map((a) =>
        selectedIds.has(a.id) && !a.tags.includes(batchTag.trim())
          ? { ...a, tags: [...a.tags, batchTag.trim()] }
          : a
      )
    );
    pushToast(`已为 ${selectedIds.size} 个字段追加标签「${batchTag}」`, 'success');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            placeholder="搜索表名、字段、分类或责任人..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={batchLevel}
            onChange={(e) => setBatchLevel(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
          >
            {levels.map((l) => (
              <option key={l.id}>{l.name}</option>
            ))}
          </select>
          <button
            onClick={applyBatchLevel}
            disabled={selectedIds.size === 0}
            className="h-9 px-3 rounded-lg border border-sky-200 bg-sky-50 text-sky-700 font-medium disabled:opacity-40"
          >
            批量定级
          </button>
          <input
            value={batchTag}
            onChange={(e) => setBatchTag(e.target.value)}
            className="h-9 w-28 px-2.5 rounded-lg border border-slate-200"
          />
          <button
            onClick={applyBatchTag}
            disabled={selectedIds.size === 0}
            className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
          >
            <Tag className="w-3.5 h-3.5" />
            批量打标
          </button>
          <button
            onClick={() => {
              exportRowsToCsv(
                '敏感数据资产台账.csv',
                ['数据源', '表名', '字段名', '分类', '分级', '脱敏算法', '责任人'],
                filtered.map((a) => [
                  a.dataSource,
                  a.tableName,
                  a.fieldName,
                  a.category,
                  a.level,
                  a.maskAlgo,
                  a.owner,
                ])
              );
              pushToast('已导出敏感数据台账 CSV', 'success');
            }}
            className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-slate-900 text-white"
          >
            <Download className="w-3.5 h-3.5" />
            导出台账
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.size > 0 && selectedIds.size === filtered.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? new Set(filtered.map((a) => a.id)) : new Set())
                    }
                  />
                </th>
                <th className="py-3 px-4">数据源 / 表名</th>
                <th className="py-3 px-4">字段及样例（脱敏）</th>
                <th className="py-3 px-4">分类分级</th>
                <th className="py-3 px-4">资产标签</th>
                <th className="py-3 px-4">关联脱敏策略</th>
                <th className="py-3 px-4">责任人 / 状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(a.id)}
                      onChange={() =>
                        setSelectedIds((prev) => {
                          const n = new Set(prev);
                          if (n.has(a.id)) n.delete(a.id);
                          else n.add(a.id);
                          return n;
                        })
                      }
                    />
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-mono font-semibold text-slate-900">{a.tableName}</div>
                    <div className="text-[11px] font-mono text-slate-400">{a.dataSource}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-mono text-sky-700 font-medium">
                      {a.fieldName} <span className="text-slate-400 font-sans">({a.fieldComment})</span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 mt-0.5">{a.sampleData}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-slate-600 mb-1">{a.category}</div>
                    <LevelBadge level={a.level} />
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {a.tags.map((tg) => (
                        <span
                          key={tg}
                          className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10.5px]"
                        >
                          {tg}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{a.maskAlgo}</td>
                  <td className="py-3 px-4">
                    <div className="text-slate-700 mb-1">{a.owner}</div>
                    <StatusBadge status={a.reviewStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
