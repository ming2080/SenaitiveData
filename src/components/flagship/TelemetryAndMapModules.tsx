import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  HardDrive,
  ShieldAlert,
  Sparkles,
  Upload,
  FileSearch,
  Layers,
  X,
} from 'lucide-react';
import { usePlatform } from '../../store/platformStore';
import { LevelBadge, StatusBadge } from '../shared/Badges';
import { useToast } from '../shared/Toast';
import { FeatureItem } from '../../data/featureRegistry';

interface Props {
  feature: FeatureItem;
}

/* =========================================================
   #53 数据运行概览 (overview-runtime)
   ========================================================= */
export const RuntimeOverviewView: React.FC<Props> = () => {
  const { scanTasks, scanRuns, sensitiveAssets } = usePlatform();
  const [range, setRange] = useState<'7d' | '30d'>('7d');

  const dailySeries =
    range === '7d'
      ? [
          { day: '12-11', runs: 34, tb: 1.8 },
          { day: '12-12', runs: 42, tb: 2.3 },
          { day: '12-13', runs: 29, tb: 1.6 },
          { day: '12-14', runs: 51, tb: 2.9 },
          { day: '12-15', runs: 47, tb: 2.6 },
          { day: '12-16', runs: 63, tb: 3.4 },
          { day: '12-17', runs: 58, tb: 3.1 },
        ]
      : [
          { day: 'W1', runs: 210, tb: 11.4 },
          { day: 'W2', runs: 245, tb: 13.8 },
          { day: 'W3', runs: 278, tb: 15.2 },
          { day: 'W4', runs: 324, tb: 17.7 },
        ];

  const maxTb = Math.max(...dailySeries.map((d) => d.tb));

  const nodeRanks = [
    { name: 'mask-worker-node-01', latency: '142 ms', load: '68%' },
    { name: 'mask-worker-node-02', latency: '118 ms', load: '54%' },
    { name: 'proxy-gateway-bj-01', latency: '34 ms', load: '41%' },
    { name: 'scan-engine-node-03', latency: '290 ms', load: '79%' },
  ];

  const tableRanks = [
    { table: 'prod_core.t_customer_base', rows: '4,820 万行', size: '18.4 GB' },
    { table: 'fin_settle.t_pay_order', rows: '3,190 万行', size: '14.2 GB' },
    { table: 'crm_oracle.t_service_ticket', rows: '1,940 万行', size: '9.6 GB' },
    { table: 'archive_dm.t_contract_hist', rows: '1,120 万行', size: '6.1 GB' },
  ];

  return (
    <div className="space-y-4">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: '脱敏与识别任务总数',
            val: `${scanTasks.length + 124}`,
            sub: `活跃实例 ${scanRuns.length} 个`,
            icon: <Activity className="w-4.5 h-4.5 text-sky-600" />,
          },
          {
            label: '任务执行成功率',
            val: '98.7%',
            sub: '近7日均值较上期 +0.6%',
            icon: <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />,
          },
          {
            label: '每日脱敏存储量',
            val: '3.1 TB',
            sub: `累计纳管敏感字段 ${sensitiveAssets.length + 6264} 项`,
            icon: <HardDrive className="w-4.5 h-4.5 text-indigo-600" />,
          },
          {
            label: '动态脱敏 P95 附加时延',
            val: '31.4 ms',
            sub: '满足 ≤50 ms 规范要求',
            icon: <Database className="w-4.5 h-4.5 text-amber-600" />,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-slate-200/90 p-4 flex items-start justify-between"
          >
            <div>
              <div className="text-xs text-slate-500">{card.label}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1 font-mono tabular-nums">
                {card.val}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">{card.sub}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">{card.icon}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">每日脱敏存储量与实例执行趋势</h3>
              <p className="text-[11px] text-slate-400">按调度批次汇总静态脱敏吞吐与任务实例数</p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
              <button
                onClick={() => setRange('7d')}
                className={`px-2.5 py-1 rounded-md ${
                  range === '7d' ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'text-slate-500'
                }`}
              >
                近7天
              </button>
              <button
                onClick={() => setRange('30d')}
                className={`px-2.5 py-1 rounded-md ${
                  range === '30d' ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'text-slate-500'
                }`}
              >
                近30天
              </button>
            </div>
          </div>

          <div className="h-56 flex items-end gap-3 pt-4 border-b border-slate-100 pb-2">
            {dailySeries.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  {d.tb}TB / {d.runs}次
                </div>
                <div className="w-full max-w-[44px] flex items-end gap-1 h-40">
                  <div
                    style={{ height: `${Math.round((d.tb / maxTb) * 100)}%` }}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-sky-600 to-cyan-400 transition-all"
                  />
                </div>
                <span className="text-[11px] font-mono text-slate-500">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Source Distribution Donut */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">脱敏来源分布</h3>
            <p className="text-[11px] text-slate-400">按接入数据源类型统计占比</p>
          </div>
          <div className="my-4 flex items-center justify-center">
            <div
              className="w-36 h-36 rounded-full flex items-center justify-center"
              style={{
                background:
                  'conic-gradient(#0284c7 0% 48%, #0ea5e9 48% 74%, #10b981 74% 90%, #f59e0b 90% 100%)',
              }}
            >
              <div className="w-22 h-22 rounded-full bg-white flex flex-col items-center justify-center">
                <span className="text-base font-bold font-mono text-slate-900">100%</span>
                <span className="text-[10px] text-slate-400">4类来源</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { label: 'MySQL 核心库', pct: '48%', color: 'bg-sky-600' },
              { label: 'PostgreSQL/数仓', pct: '26%', color: 'bg-sky-400' },
              { label: 'Oracle / 达梦', pct: '16%', color: 'bg-emerald-500' },
              { label: '文件与共享目录', pct: '10%', color: 'bg-amber-500' },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-xs ${s.color}`} />
                <span className="text-slate-600 truncate">{s.label}</span>
                <span className="font-mono font-semibold text-slate-800 ml-auto">{s.pct}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">执行节点耗时排行</h3>
          <div className="space-y-2.5 text-xs">
            {nodeRanks.map((n, i) => (
              <div key={n.name} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded bg-slate-200 text-slate-700 font-mono text-[11px] flex items-center justify-center font-bold">
                    {i + 1}
                  </span>
                  <span className="font-mono font-medium text-slate-800">{n.name}</span>
                </div>
                <div className="flex items-center gap-4 font-mono">
                  <span className="text-slate-500">CPU {n.load}</span>
                  <span className="font-semibold text-sky-700">{n.latency}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">大存储脱敏表排行榜</h3>
          <div className="space-y-2.5 text-xs">
            {tableRanks.map((t, i) => (
              <div key={t.table} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded bg-sky-100 text-sky-700 font-mono text-[11px] flex items-center justify-center font-bold">
                    {i + 1}
                  </span>
                  <span className="font-mono font-medium text-slate-800">{t.table}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-slate-500">{t.rows}</span>
                  <span className="font-mono font-semibold text-slate-900">{t.size}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   #54 脱敏监控概览 (overview-masking)
   ========================================================= */
export const MaskingMonitorOverviewView: React.FC<Props> = () => {
  const { sensitiveWords, maskRules } = usePlatform();
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  const wordCloud = [
    { word: '身份证号', weight: 'text-lg font-bold text-rose-600 bg-rose-50 border-rose-200' },
    { word: '手机号', weight: 'text-base font-bold text-amber-700 bg-amber-50 border-amber-200' },
    { word: '银行卡号', weight: 'text-base font-semibold text-rose-600 bg-rose-50 border-rose-200' },
    { word: '客户姓名', weight: 'text-sm font-semibold text-sky-700 bg-sky-50 border-sky-200' },
    { word: '通讯地址', weight: 'text-sm font-medium text-slate-700 bg-slate-100 border-slate-200' },
    { word: '电子邮箱', weight: 'text-xs font-medium text-sky-700 bg-sky-50 border-sky-200' },
    { word: '统一社会信用代码', weight: 'text-xs font-medium text-emerald-700 bg-emerald-50 border-emerald-200' },
    { word: '生物特征', weight: 'text-sm font-semibold text-rose-700 bg-rose-50 border-rose-200' },
    { word: '征信评分', weight: 'text-xs font-medium text-amber-700 bg-amber-50 border-amber-200' },
  ];

  const algoRanks = [
    { name: '字符遮盖脱敏（保留前N后M）', calls: 18420, pct: 86 },
    { name: 'AES-256 / SM4 对称加密', calls: 12190, pct: 64 },
    { name: 'SHA-256 不可逆哈希', calls: 8430, pct: 45 },
    { name: '关键字随机码表替换', calls: 5620, pct: 32 },
    { name: 'SQL 自定义仿真转换', calls: 3910, pct: 21 },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/90 p-4">
          <div className="text-xs text-slate-500">已启用敏感词规则</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{sensitiveWords.length} 条</div>
          <div className="text-[11px] text-emerald-600 mt-1">本月新增 4 条国家标准规则</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/90 p-4">
          <div className="text-xs text-slate-500">字段识别覆盖率</div>
          <div className="text-2xl font-bold font-mono text-sky-700 mt-1">94.6%</div>
          <div className="text-[11px] text-slate-400 mt-1">达标线 ≥90%（已完成验收指标）</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/90 p-4">
          <div className="text-xs text-slate-500">内置与自定义脱敏算法</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{maskRules.length} 项</div>
          <div className="text-[11px] text-slate-400 mt-1">覆盖 7 大算法门类</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Word Cloud */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">敏感词命中热点词云</h3>
            <Sparkles className="w-4 h-4 text-sky-500" />
          </div>
          <div className="flex flex-wrap gap-2.5 py-4">
            {wordCloud.map((wc) => (
              <button
                key={wc.word}
                onClick={() => setSelectedWord(wc.word)}
                className={`px-3 py-1.5 rounded-full border transition-transform hover:scale-105 ${wc.weight} ${
                  selectedWord === wc.word ? 'ring-2 ring-sky-500' : ''
                }`}
              >
                {wc.word}
              </button>
            ))}
          </div>
          {selectedWord && (
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
              已聚焦热点敏感词：<span className="font-semibold text-slate-900">{selectedWord}</span> —— 覆盖核心生产与结算库，已全部绑定 L3/L4 脱敏策略。
            </div>
          )}
        </div>

        {/* High-Frequency Algorithms */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">高频脱敏算法调用排行</h3>
          <div className="space-y-3 text-xs">
            {algoRanks.map((a) => (
              <div key={a.name} className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-800">{a.name}</span>
                  <span className="font-mono text-slate-600">{a.calls.toLocaleString()} 万次</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${a.pct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   #111 明水印样式配置 (watermark-style) - Live Preview
   ========================================================= */
export const WatermarkStyleView: React.FC<Props> = () => {
  const { pushToast } = useToast();
  const { recordAudit } = usePlatform();
  const [text, setText] = useState('张伟 · 数据安全管理部 · 2026-12-17');
  const [fontSize, setFontSize] = useState(14);
  const [opacity, setOpacity] = useState(0.18);
  const [angle, setAngle] = useState(-24);
  const [color, setColor] = useState('#0284c7');
  const [density, setDensity] = useState(3);

  const tiles = Array.from({ length: density * 4 });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-5 space-y-4 text-xs">
        <h3 className="text-sm font-bold text-slate-900">明水印参数实时配置</h3>
        <div>
          <label className="block font-medium text-slate-700 mb-1">水印内容模板</label>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-slate-200"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">字号 ({fontSize}px)</label>
            <input
              type="range"
              min={10}
              max={24}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">透明度 ({Math.round(opacity * 100)}%)</label>
            <input
              type="range"
              min={0.05}
              max={0.5}
              step={0.01}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">倾斜角度 ({angle}°)</label>
            <input
              type="range"
              min={-45}
              max={45}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">平铺密度</label>
            <select
              value={density}
              onChange={(e) => setDensity(Number(e.target.value))}
              className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value={2}>稀疏</option>
              <option value={3}>标准</option>
              <option value={4}>高密度防拍照</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block font-medium text-slate-700 mb-1">水印颜色</label>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-9 w-20 rounded border border-slate-200 cursor-pointer"
          />
        </div>
        <button
          onClick={() => {
            recordAudit('明水印样式配置', '保存明水印模板', text);
            pushToast('明水印样式模板已保存并生效', 'success');
          }}
          className="w-full h-9 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700"
        >
          保存为导出默认水印样式
        </button>
      </div>

      {/* Live Document Overlay Preview */}
      <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 p-5 flex flex-col">
        <div className="text-xs font-semibold text-slate-700 mb-3">
          报表与外发文档水印叠加实时预览
        </div>
        <div className="relative flex-1 min-h-[340px] rounded-xl border border-slate-200 bg-slate-50/70 p-6 overflow-hidden">
          <div className="relative z-10 space-y-3 text-xs">
            <div className="text-sm font-bold text-slate-900">敏感数据外发审批单预览样本 · OUT-2026-089</div>
            <div className="grid grid-cols-3 gap-2 font-mono text-[11px] bg-white/80 p-3 rounded-lg border border-slate-200">
              <div className="font-semibold">客户姓名</div>
              <div className="font-semibold">证件号码</div>
              <div className="font-semibold">结算账户</div>
              <div>张*</div>
              <div>1101**********281X</div>
              <div>6222***********6543</div>
              <div>李*</div>
              <div>3101**********0921</div>
              <div>6228***********1104</div>
            </div>
          </div>

          {/* Watermark Layer */}
          <div
            className="absolute inset-0 pointer-events-none grid place-items-center select-none overflow-hidden"
            style={{ gridTemplateColumns: `repeat(${density}, minmax(0, 1fr))` }}
          >
            {tiles.map((_, i) => (
              <div
                key={i}
                style={{
                  color,
                  opacity,
                  fontSize: `${fontSize}px`,
                  transform: `rotate(${angle}deg)`,
                }}
                className="font-mono font-semibold whitespace-nowrap"
              >
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   #113 水印提取与验证 (watermark-verify)
   ========================================================= */
export const WatermarkVerifyView: React.FC<Props> = () => {
  const { pushToast } = useToast();
  const [fileName, setFileName] = useState('外发结算对账表_2026Q4_脱敏版.xlsx');
  const [decoded, setDecoded] = useState<{
    operator: string;
    dept: string;
    exportTime: string;
    purpose: string;
    confidence: string;
  } | null>({
    operator: '李明 (liming_fin)',
    dept: '财务结算中心',
    exportTime: '2026-12-16 15:42:18',
    purpose: '合作银行季度对账外发（审批单 OUT-2026-089）',
    confidence: '99.4%',
  });

  const handleVerify = () => {
    setDecoded({
      operator: '李明 (liming_fin)',
      dept: '财务结算中心',
      exportTime: '2026-12-16 15:42:18',
      purpose: '合作银行季度对账外发（审批单 OUT-2026-089）',
      confidence: '99.4%',
    });
    pushToast(`已完成「${fileName}」暗水印提取核验`, 'success');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">疑似外泄文件水印提取与溯源核验</h3>
          <p className="text-slate-500 mt-0.5">支持从 Excel / PDF / 图片中提取明水印与盲水印编码标识</p>
        </div>
        <button
          onClick={handleVerify}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-sky-600 text-white font-medium"
        >
          <FileSearch className="w-4 h-4" />
          开始提取验证
        </button>
      </div>

      <div className="p-6 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 flex flex-col items-center justify-center gap-2">
        <Upload className="w-7 h-7 text-sky-600" />
        <div className="font-semibold text-slate-800">当前待核验文件：{fileName}</div>
        <input
          type="text"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          className="w-full max-w-md h-8 px-3 rounded-lg border border-slate-200 bg-white text-center font-mono"
        />
      </div>

      {decoded && (
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-900 text-sm">水印溯源解析成功</span>
            <span className="font-mono font-semibold text-emerald-700">置信度 {decoded.confidence}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 text-slate-700">
            <div><span className="text-slate-500">导出责任人：</span><span className="font-semibold">{decoded.operator}</span></div>
            <div><span className="text-slate-500">所属部门：</span><span>{decoded.dept}</span></div>
            <div><span className="text-slate-500">导出时间戳：</span><span className="font-mono">{decoded.exportTime}</span></div>
            <div><span className="text-slate-500">登记用途：</span><span>{decoded.purpose}</span></div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   #178 敏感数据地图 (sensitive-map)
   ========================================================= */
export const SensitiveMapView: React.FC<Props> = () => {
  const [groupBy, setGroupBy] = useState<'系统' | '部门'>('系统');
  const [activeNode, setActiveNode] = useState<string | null>(null);

  const domains = [
    {
      name: groupBy === '系统' ? '核心交易系统 (prod_core_mysql_01)' : '客户服务中心',
      level: 'L4 核心',
      tables: 164,
      fields: 412,
      coverage: '96.2%',
      protections: ['字段级加密', '动态脱敏代理', '访问双人复核'],
      risk: '低风险（已全量纳管）',
    },
    {
      name: groupBy === '系统' ? '财务结算平台 (fin_settle_pg_02)' : '财务结算中心',
      level: 'L4 核心',
      tables: 88,
      fields: 236,
      coverage: '94.8%',
      protections: ['SM4 国密存储', '外发强制水印', '导出审批'],
      risk: '中风险（1个视图待复核）',
    },
    {
      name: groupBy === '系统' ? 'CRM 客户服务平台 (crm_oracle_19c)' : '业务发展部',
      level: 'L3 敏感',
      tables: 112,
      fields: 318,
      coverage: '91.5%',
      protections: ['字符遮盖脱敏', '即席查询限流'],
      risk: '低风险',
    },
    {
      name: groupBy === '系统' ? '共享文件服务器 (smb_corp_share)' : '采购供应部',
      level: 'L3 敏感',
      tables: 46,
      fields: 129,
      coverage: '87.0%',
      protections: ['文件内容扫描', '明暗双水印'],
      risk: '需关注（覆盖率待提升至90%）',
    },
  ];

  const selected = domains.find((d) => d.name === activeNode) ?? domains[0];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs">
          <Layers className="w-4 h-4 text-sky-600" />
          <span className="font-semibold text-slate-900">敏感数据全局分布地图</span>
        </div>
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
          {(['系统', '部门'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroupBy(g)}
              className={`px-3 py-1 rounded-md ${
                groupBy === g ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'text-slate-500'
              }`}
            >
              按{g}视图
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {domains.map((d) => (
          <div
            key={d.name}
            onClick={() => setActiveNode(d.name)}
            className={`bg-white rounded-xl border p-4 cursor-pointer transition-all ${
              selected.name === d.name
                ? 'border-sky-500 ring-2 ring-sky-500/15'
                : 'border-slate-200 hover:border-sky-300'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">{d.name}</h4>
              <LevelBadge level={d.level} />
            </div>
            <div className="grid grid-cols-3 gap-2 my-3 text-xs">
              <div className="p-2 rounded-lg bg-slate-50">
                <div className="text-slate-400">涉敏表数</div>
                <div className="font-mono font-bold text-slate-900">{d.tables}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-50">
                <div className="text-slate-400">敏感字段</div>
                <div className="font-mono font-bold text-sky-700">{d.fields}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-50">
                <div className="text-slate-400">策略覆盖率</div>
                <div className="font-mono font-bold text-emerald-700">{d.coverage}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {d.protections.map((p) => (
                <span key={p} className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 text-[11px]">
                  {p}
                </span>
              ))}
            </div>
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                {d.risk}
              </span>
              <StatusBadge status={d.coverage >= '90%' ? '达标' : '待整改'} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
