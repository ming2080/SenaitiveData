import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  FlaskConical,
  Edit3,
  CheckCircle2,
  Code2,
  Wand2,
  ArrowRight,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import { usePlatform, MaskRuleItem } from '../../store/platformStore';
import {
  applyCharMask,
  applyKeywordReplace,
  applyRoundingMask,
  applyCharShift,
  applySimulatedEncrypt,
  applySimulatedDecrypt,
  applyHashMask,
  evaluateSqlMaskPreview,
} from '../../utils/maskingEngine';
import { LevelBadge, StatusBadge } from '../shared/Badges';
import { useToast } from '../shared/Toast';
import { FeatureItem } from '../../data/featureRegistry';

interface Props {
  feature: FeatureItem;
}

const ALGO_MAP: Record<string, MaskRuleItem['algoType']> = {
  'mask-char': 'char',
  'mask-keyword': 'keyword',
  'mask-round': 'round',
  'mask-shift': 'shift',
  'mask-encrypt': 'encrypt',
  'mask-hash': 'hash',
  'mask-sql': 'sql',
};

export const MaskAlgorithmCenterView: React.FC<Props> = ({ feature }) => {
  const { maskRules, setMaskRules, levels, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const algoType = ALGO_MAP[feature.flagshipKey || 'mask-char'] || 'char';

  const rules = maskRules.filter((r) => r.algoType === algoType);

  const [testingRule, setTestingRule] = useState<MaskRuleItem | null>(null);
  const [testInput, setTestInput] = useState('');
  const [testOutput, setTestOutput] = useState('');
  const [decryptedOutput, setDecryptedOutput] = useState('');
  const [editParams, setEditParams] = useState<Record<string, string | number>>({});
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState('');
  const [newLevel, setNewLevel] = useState('L3 敏感');
  const [newSample, setNewSample] = useState('13812345678');
  const [newParam1, setNewParam1] = useState('3');
  const [newParam2, setNewParam2] = useState('4');

  const computeSyncPreview = (
    type: MaskRuleItem['algoType'],
    input: string,
    params: Record<string, string | number>
  ): string => {
    if (type === 'char') {
      return applyCharMask(
        input,
        Number(params.keepHead ?? 4),
        Number(params.keepTail ?? 2),
        String(params.maskChar ?? '*')
      );
    }
    if (type === 'keyword') {
      return applyKeywordReplace(input, [
        { pattern: '北京市海淀区', replacement: 'BJ-HD-902' },
        { pattern: '622202', replacement: '998801' },
      ]);
    }
    if (type === 'round') {
      return applyRoundingMask(
        input,
        (params.mode as 'number-hundred' | 'date-minute') || 'number-hundred',
        Number(params.precision ?? 2)
      );
    }
    if (type === 'shift') {
      return applyCharShift(
        input,
        (params.direction as 'left' | 'right') || 'left',
        Number(params.steps ?? 3)
      );
    }
    if (type === 'encrypt') {
      return applySimulatedEncrypt(
        input,
        (params.algorithm as 'AES-256' | 'SM4' | '3DES' | 'DES') || 'AES-256',
        String(params.secretKey ?? 'SDP-KMS-2026')
      );
    }
    if (type === 'sql') {
      return evaluateSqlMaskPreview(String(params.sqlExpr ?? ''), input);
    }
    return '';
  };

  useEffect(() => {
    if (!testingRule) return;
    if (algoType === 'hash') {
      applyHashMask(
        testInput,
        (editParams.algo as 'SHA-256' | 'SHA-512' | 'SM3-SIM') || 'SHA-256',
        Number(editParams.targetLength ?? 64)
      ).then(setTestOutput);
    } else {
      const res = computeSyncPreview(algoType, testInput, editParams);
      setTestOutput(res);
      if (algoType === 'encrypt') {
        setDecryptedOutput(
          applySimulatedDecrypt(
            res,
            (editParams.algorithm as 'AES-256' | 'SM4' | '3DES' | 'DES') || 'AES-256',
            String(editParams.secretKey ?? 'SDP-KMS-2026')
          )
        );
      }
    }
  }, [testingRule, testInput, editParams, algoType]);

  const openTestModal = (rule: MaskRuleItem) => {
    setTestingRule(rule);
    setTestInput(rule.sampleInput);
    setEditParams({ ...rule.params });
  };

  const saveRuleEdits = () => {
    if (!testingRule) return;
    setMaskRules((prev) =>
      prev.map((r) => (r.id === testingRule.id ? { ...r, params: editParams, sampleInput: testInput } : r))
    );
    recordAudit(feature.l3 || feature.l2, '更新并测试脱敏算法参数', testingRule.name);
    pushToast(`已保存算法「${testingRule.name}」参数配置`, 'success');
    setTestingRule(null);
  };

  const createRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const params: Record<string, string | number> =
      algoType === 'char'
        ? { keepHead: Number(newParam1) || 3, keepTail: Number(newParam2) || 4, maskChar: '*' }
        : algoType === 'shift'
        ? { direction: 'left', steps: Number(newParam1) || 3 }
        : algoType === 'encrypt'
        ? { algorithm: 'AES-256', secretKey: newParam1 || 'SDP-CUSTOM-KEY' }
        : algoType === 'hash'
        ? { algo: 'SHA-256', targetLength: Number(newParam1) || 64 }
        : algoType === 'sql'
        ? { sqlExpr: newParam1 || "REGEXP_REPLACE(col, '(\\\\d{3})\\\\d{4}(\\\\d{4})', '$1****$2')" }
        : algoType === 'round'
        ? { mode: 'number-hundred', precision: Number(newParam1) || 2 }
        : { dictName: newParam1 || '自定义映射词表' };

    const item: MaskRuleItem = {
      id: `mr-${algoType}-${Date.now()}`,
      algoType,
      name: newName,
      level: newLevel,
      isBuiltIn: false,
      configSummary: `自定义${feature.l3 || feature.l2}规则`,
      sampleInput: newSample,
      params,
      updatedAt: '2026-12-17 14:25',
    };
    setMaskRules((prev) => [item, ...prev]);
    recordAudit(feature.l3 || feature.l2, '新增脱敏规则', item.name);
    pushToast(`已新增脱敏规则「${item.name}」`, 'success');
    setShowAdd(false);
    setNewName('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          当前算法类型：<span className="font-semibold text-slate-900">{feature.l3 || feature.l2}</span> ·
          支持点击“测试 / 编辑测试”实时输入样例数据验证脱敏精度与可逆性
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          新增自定义规则
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rules.map((rule) => {
          const previewOut =
            algoType === 'hash'
              ? 'sha256:9f86d081884c7d659a2feaa0c55ad015...'
              : computeSyncPreview(algoType, rule.sampleInput, rule.params);
          return (
            <div
              key={rule.id}
              className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-col justify-between gap-3 hover:border-sky-300 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{rule.name}</h4>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          rule.isBuiltIn
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {rule.isBuiltIn ? '内置' : '自定义'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{rule.configSummary}</p>
                  </div>
                  <LevelBadge level={rule.level} />
                </div>

                {/* Live Before/After Preview Box */}
                <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200/70 space-y-1.5 text-[11px] font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">原始样例:</span>
                    <span className="text-slate-800 truncate">{rule.sampleInput}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sky-600">脱敏效果:</span>
                    <span className="text-sky-800 font-semibold truncate">{previewOut}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-[11px] text-slate-400 font-mono">{rule.updatedAt}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openTestModal(rule)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 font-medium"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    编辑测试
                  </button>
                  {!rule.isBuiltIn && (
                    <button
                      onClick={() => {
                        setMaskRules((prev) => prev.filter((x) => x.id !== rule.id));
                        pushToast(`已删除规则「${rule.name}」`, 'info');
                      }}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Live Tester Modal */}
      {testingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  实时脱敏效果验证 · {testingRule.name}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  修改参数或测试输入值后，下方实时输出计算结果
                </p>
              </div>
              <button onClick={() => setTestingRule(null)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dynamic parameter controls per algo */}
            {algoType === 'char' && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">保留前几位</label>
                  <input
                    type="number"
                    min={0}
                    max={12}
                    value={Number(editParams.keepHead ?? 4)}
                    onChange={(e) => setEditParams({ ...editParams, keepHead: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">保留后几位</label>
                  <input
                    type="number"
                    min={0}
                    max={12}
                    value={Number(editParams.keepTail ?? 2)}
                    onChange={(e) => setEditParams({ ...editParams, keepTail: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">遮盖字符</label>
                  <input
                    maxLength={1}
                    value={String(editParams.maskChar ?? '*')}
                    onChange={(e) => setEditParams({ ...editParams, maskChar: e.target.value || '*' })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </div>
              </div>
            )}

            {algoType === 'shift' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">移位方向</label>
                  <select
                    value={String(editParams.direction ?? 'left')}
                    onChange={(e) => setEditParams({ ...editParams, direction: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="left">向左循环移位</option>
                    <option value="right">向右循环移位</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">移位位数</label>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={Number(editParams.steps ?? 3)}
                    onChange={(e) => setEditParams({ ...editParams, steps: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </div>
              </div>
            )}

            {algoType === 'encrypt' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">对称加密算法</label>
                  <select
                    value={String(editParams.algorithm ?? 'AES-256')}
                    onChange={(e) => setEditParams({ ...editParams, algorithm: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono"
                  >
                    <option value="AES-256">AES-256</option>
                    <option value="SM4">SM4 (国密)</option>
                    <option value="3DES">3DES</option>
                    <option value="DES">DES</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">托管密钥标识</label>
                  <input
                    value={String(editParams.secretKey ?? '')}
                    onChange={(e) => setEditParams({ ...editParams, secretKey: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </div>
              </div>
            )}

            {algoType === 'hash' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Hash 摘要算法</label>
                  <select
                    value={String(editParams.algo ?? 'SHA-256')}
                    onChange={(e) => setEditParams({ ...editParams, algo: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono"
                  >
                    <option value="SHA-256">SHA-256</option>
                    <option value="SHA-512">SHA-512</option>
                    <option value="SM3-SIM">SM3</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">目标字段长度适配</label>
                  <input
                    type="number"
                    min={16}
                    max={128}
                    value={Number(editParams.targetLength ?? 64)}
                    onChange={(e) =>
                      setEditParams({ ...editParams, targetLength: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </div>
              </div>
            )}

            {algoType === 'sql' && (
              <div>
                <label className="block font-medium text-slate-700 mb-1">自定义 SQL 脱敏表达式</label>
                <textarea
                  rows={2}
                  value={String(editParams.sqlExpr ?? '')}
                  onChange={(e) => setEditParams({ ...editParams, sqlExpr: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-200 font-mono"
                />
              </div>
            )}

            <div>
              <label className="block font-medium text-slate-700 mb-1">测试原始输入</label>
              <input
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 space-y-2 font-mono">
              <div className="flex items-center gap-2 text-sky-400">
                <Lock className="w-3.5 h-3.5" />
                <span>脱敏输出：</span>
                <span className="text-white break-all">{testOutput}</span>
              </div>
              {algoType === 'encrypt' && (
                <div className="flex items-center gap-2 text-emerald-400 border-t border-slate-800 pt-2">
                  <Unlock className="w-3.5 h-3.5" />
                  <span>溯源解密验证：</span>
                  <span className="text-white">{decryptedOutput}</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTestingRule(null)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-slate-600"
              >
                关闭
              </button>
              <button
                type="button"
                onClick={saveRuleEdits}
                className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium"
              >
                保存参数到规则
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Rule Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={createRule}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">新增{feature.l3 || feature.l2}规则</h3>
            <div>
              <label className="block font-medium text-slate-700 mb-1">规则名称 *</label>
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">适用敏感级别</label>
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-white"
                >
                  {levels.map((l) => (
                    <option key={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">测试样例数据</label>
                <input
                  value={newSample}
                  onChange={(e) => setNewSample(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">主要参数 / 表达式</label>
                <input
                  value={newParam1}
                  onChange={(e) => setNewParam1(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
              </div>
              {algoType === 'char' && (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">保留末尾位数</label>
                  <input
                    value={newParam2}
                    onChange={(e) => setNewParam2(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-slate-600"
              >
                取消
              </button>
              <button type="submit" className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium">
                创建规则
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   #35 脱敏算法模板 (mask-template)
   ========================================================= */
export const MaskTemplateView: React.FC<Props> = () => {
  const { maskTemplates, setMaskTemplates, maskRules, recordAudit } = usePlatform();
  const { pushToast } = useToast();
  const [kw, setKw] = useState('');
  const [matchFilter, setMatchFilter] = useState('全部');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showAdd, setShowAdd] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplDomain, setTplDomain] = useState('客户信息域');
  const [pickedAlgos, setPickedAlgos] = useState<Set<string>>(new Set(['mr-char-1', 'mr-char-2']));

  const filtered = maskTemplates.filter((t) => {
    if (matchFilter !== '全部' && t.matchType !== matchFilter) return false;
    if (!kw.trim()) return true;
    return t.name.includes(kw) || t.domain.includes(kw);
  });

  const toggleEnable = (id: string) => {
    setMaskTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t))
    );
    pushToast('模板启用状态已更新', 'success');
  };

  const batchDelete = () => {
    if (selectedIds.size === 0) return;
    setMaskTemplates((prev) => prev.filter((t) => !selectedIds.has(t.id)));
    recordAudit('脱敏算法模板', '批量删除模板', `共 ${selectedIds.size} 套`);
    pushToast(`已删除 ${selectedIds.size} 套脱敏模板`, 'info');
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={kw}
            onChange={(e) => setKw(e.target.value)}
            placeholder="搜索模板名称或业务域..."
            className="h-9 px-3 w-60 rounded-lg border border-slate-200 text-xs"
          />
          <select
            value={matchFilter}
            onChange={(e) => setMatchFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="全部">全部匹配类型</option>
            <option value="分类分级驱动">分类分级驱动</option>
            <option value="字段名+内容">字段名+内容</option>
            <option value="正则特征">正则特征</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={batchDelete}
            disabled={selectedIds.size === 0}
            className="h-9 px-3 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium disabled:opacity-40"
          >
            批量删除 ({selectedIds.size})
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-sky-600 text-white text-xs font-medium"
          >
            <Plus className="w-4 h-4" />
            增加模板
          </button>
        </div>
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
                    setSelectedIds(e.target.checked ? new Set(filtered.map((t) => t.id)) : new Set())
                  }
                />
              </th>
              <th className="py-3 px-4">模板名称 / 业务域</th>
              <th className="py-3 px-4">匹配类型</th>
              <th className="py-3 px-4">组合脱敏算法</th>
              <th className="py-3 px-4">启用状态</th>
              <th className="py-3 px-4 text-right">引用任务</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((tpl) => (
              <tr
                key={tpl.id}
                className={`transition-colors ${!tpl.enabled ? 'opacity-60 bg-slate-50/50' : 'hover:bg-slate-50/70'}`}
              >
                <td className="py-3 px-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(tpl.id)}
                    onChange={() =>
                      setSelectedIds((prev) => {
                        const n = new Set(prev);
                        if (n.has(tpl.id)) n.delete(tpl.id);
                        else n.add(tpl.id);
                        return n;
                      })
                    }
                  />
                </td>
                <td className="py-3 px-4">
                  <div className="font-semibold text-slate-900">{tpl.name}</div>
                  <div className="text-[11px] text-slate-400">{tpl.domain}</div>
                </td>
                <td className="py-3 px-4">{tpl.matchType}</td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1">
                    {tpl.algorithmNames.map((an) => (
                      <span
                        key={an}
                        className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200/60 text-[11px]"
                      >
                        {an}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => toggleEnable(tpl.id)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      tpl.enabled ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        tpl.enabled ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </td>
                <td className="py-3 px-4 text-right font-mono">{tpl.refCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!tplName.trim()) return;
              const chosen = maskRules.filter((r) => pickedAlgos.has(r.id));
              setMaskTemplates((prev) => [
                {
                  id: `tpl-${Date.now()}`,
                  name: tplName,
                  domain: tplDomain,
                  matchType: '分类分级驱动',
                  algorithmIds: chosen.map((c) => c.id),
                  algorithmNames: chosen.map((c) => c.name),
                  enabled: true,
                  refCount: 0,
                  updatedAt: '2026-12-17 14:30',
                },
                ...prev,
              ]);
              pushToast(`已创建脱敏算法模板「${tplName}」`, 'success');
              setShowAdd(false);
              setTplName('');
            }}
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">新建脱敏算法模板</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">模板名称 *</label>
                <input
                  required
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">适用业务域</label>
                <input
                  value={tplDomain}
                  onChange={(e) => setTplDomain(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1.5">选择组合脱敏算法</label>
              <div className="max-h-48 overflow-y-auto space-y-1.5 p-2 rounded-lg border border-slate-200">
                {maskRules.map((r) => (
                  <label key={r.id} className="flex items-center gap-2 p-1.5 hover:bg-slate-50 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pickedAlgos.has(r.id)}
                      onChange={() =>
                        setPickedAlgos((prev) => {
                          const n = new Set(prev);
                          if (n.has(r.id)) n.delete(r.id);
                          else n.add(r.id);
                          return n;
                        })
                      }
                    />
                    <span className="font-medium text-slate-800">{r.name}</span>
                    <span className="text-slate-400">({r.algoType})</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 text-slate-600"
              >
                取消
              </button>
              <button type="submit" className="h-9 px-4 rounded-lg bg-sky-600 text-white font-medium">
                保存模板
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   #36 字段类型映射配置 (task-mapping) - 向导模式 & 脚本模式切换
   ========================================================= */
export const TaskMappingModeView: React.FC<Props> = () => {
  const { pushToast } = useToast();
  const { recordAudit } = usePlatform();
  const [mode, setMode] = useState<'wizard' | 'script'>('wizard');
  const [mappings, setMappings] = useState([
    { sourceField: 'id_card_no', sourceType: 'VARCHAR(18)', targetField: 'id_card_masked', algo: '保留前4后2遮盖', checked: true },
    { sourceField: 'mobile_phone', sourceType: 'VARCHAR(20)', targetField: 'mobile_masked', algo: '保留前3后4遮盖', checked: true },
    { sourceField: 'bank_acct', sourceType: 'VARCHAR(32)', targetField: 'bank_acct_enc', algo: 'SM4 国密加密', checked: true },
    { sourceField: 'settle_amount', sourceType: 'DECIMAL(14,2)', targetField: 'settle_round', algo: '金额整百取整', checked: false },
  ]);
  const [sqlScript, setSqlScript] = useState(
    `-- 脱敏采集脚本模式\nSELECT\n  id,\n  CONCAT(SUBSTR(id_card_no, 1, 4), '************', SUBSTR(id_card_no, -2)) AS id_card_masked,\n  CONCAT(SUBSTR(mobile_phone, 1, 3), '****', SUBSTR(mobile_phone, -4)) AS mobile_masked,\n  FLOOR(settle_amount / 100) * 100 AS settle_round\nFROM prod_core_mysql_01.t_customer_base\nWHERE updated_at >= DATE_SUB(NOW(), INTERVAL 1 DAY);`
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">字段类型映射与数据采集配置中心</h3>
          <p className="text-xs text-slate-500 mt-0.5">支持无代码「向导模式」与高自由度「脚本模式」双模式切换</p>
        </div>
        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-medium">
          <button
            onClick={() => setMode('wizard')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              mode === 'wizard' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            向导模式
          </button>
          <button
            onClick={() => setMode('script')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              mode === 'script' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            脚本模式
          </button>
        </div>
      </div>

      {mode === 'wizard' ? (
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <th className="py-2.5 px-3">启用</th>
              <th className="py-2.5 px-3">源表字段</th>
              <th className="py-2.5 px-3">字段类型</th>
              <th className="py-2.5 px-3">映射目标字段</th>
              <th className="py-2.5 px-3">绑定脱敏算法</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {mappings.map((m, idx) => (
              <tr key={m.sourceField}>
                <td className="py-2.5 px-3">
                  <input
                    type="checkbox"
                    checked={m.checked}
                    onChange={() =>
                      setMappings((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, checked: !x.checked } : x))
                      )
                    }
                  />
                </td>
                <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">{m.sourceField}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">{m.sourceType}</td>
                <td className="py-2.5 px-3 font-mono text-sky-700 flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                  {m.targetField}
                </td>
                <td className="py-2.5 px-3">
                  <select
                    value={m.algo}
                    onChange={(e) =>
                      setMappings((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, algo: e.target.value } : x))
                      )
                    }
                    className="h-8 px-2 rounded border border-slate-200 bg-white"
                  >
                    <option>保留前4后2遮盖</option>
                    <option>保留前3后4遮盖</option>
                    <option>SM4 国密加密</option>
                    <option>SHA-256 匿名哈希</option>
                    <option>金额整百取整</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <textarea
          rows={9}
          value={sqlScript}
          onChange={(e) => setSqlScript(e.target.value)}
          className="w-full p-4 rounded-xl bg-slate-900 text-sky-200 font-mono text-xs leading-6 focus:outline-none"
        />
      )}

      <div className="flex justify-end gap-2 pt-2">
        <button
          onClick={() => {
            recordAudit('字段类型映射配置', '校验并保存映射配置', mode === 'wizard' ? '向导模式' : '脚本模式');
            pushToast('采集映射配置校验通过并已保存', 'success');
          }}
          className="h-9 px-4 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
        >
          校验并保存配置
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   #37 向导式配置 (task-wizard) - 五步脱敏任务向导
   ========================================================= */
export const MaskTaskWizardView: React.FC<Props> = () => {
  const { pushToast } = useToast();
  const { recordAudit } = usePlatform();
  const [step, setStep] = useState(1);
  const [taskName, setTaskName] = useState('测试环境客户宽表脱敏交付任务');
  const [sourceDb, setSourceDb] = useState('prod_core_mysql_01');
  const [targetDb, setTargetDb] = useState('uat_sandbox_mysql_01');
  const [schedule, setSchedule] = useState('每日 02:00 低峰自动执行');

  const steps = [
    '1. 基本信息定义',
    '2. 敏感数据扫描',
    '3. 规则配置',
    '4. 字段映射',
    '5. 调度策略设置',
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
        {steps.map((label, i) => (
          <button
            key={label}
            onClick={() => setStep(i + 1)}
            className={`px-3 py-2.5 rounded-xl border text-left text-xs ${
              step === i + 1
                ? 'border-sky-500 bg-sky-50 text-sky-900 font-semibold'
                : step > i + 1
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                : 'border-slate-200 bg-slate-50 text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs min-h-[220px]">
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
            <div className="md:col-span-2">
              <label className="block font-medium text-slate-700 mb-1">脱敏任务名称</label>
              <input
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">源数据库</label>
              <input
                value={sourceDb}
                onChange={(e) => setSourceDb(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">目标写入库</label>
              <input
                value={targetDb}
                onChange={(e) => setTargetDb(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono"
              />
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-2">
            <div className="font-semibold text-slate-800">自动关联敏感发现结果（共命中 14 个敏感字段）：</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {['id_card_no (L4)', 'mobile_phone (L3)', 'bank_card_num (L4)', 'cust_name (L3)', 'home_addr (L3)', 'contact_email (L3)'].map((f) => (
                <div key={f} className="p-2.5 rounded-lg bg-white border border-slate-200 font-mono flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-2 max-w-xl">
            <div className="font-semibold text-slate-800">已匹配标准脱敏规则集：登记域法人敏感信息模板</div>
            <p className="text-slate-600">L4 核心字段默认绑定不可逆哈希 / SM4 加密 / 强遮盖；L3 敏感字段绑定字符遮盖脱敏。</p>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-2 max-w-xl">
            <div className="font-semibold text-slate-800">字段类型与结构一致性校验通过</div>
            <p className="text-slate-600">源库表与目标库表 14 个脱敏字段类型完全兼容（VARCHAR / DECIMAL 长度满足写入要求）。</p>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-3 max-w-xl">
            <label className="block font-medium text-slate-700">执行周期策略</label>
            <select
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
            >
              <option>每日 02:00 低峰自动执行</option>
              <option>立即执行一次</option>
              <option>每周一 03:00 增量脱敏</option>
            </select>
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
              全部五步向导配置已完成，可直接提交并进入调度执行队列。
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button
          disabled={step === 1}
          onClick={() => setStep((s) => s - 1)}
          className="h-9 px-4 rounded-lg border border-slate-200 text-xs disabled:opacity-40"
        >
          上一步
        </button>
        {step < 5 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            className="h-9 px-5 rounded-lg bg-sky-600 text-white text-xs font-medium"
          >
            下一步
          </button>
        ) : (
          <button
            onClick={() => {
              recordAudit('向导式配置', '提交五步脱敏任务', taskName);
              pushToast(`脱敏任务「${taskName}」已提交调度`, 'success');
              setStep(1);
            }}
            className="h-9 px-5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
          >
            提交并启动调度
          </button>
        )}
      </div>
    </div>
  );
};
