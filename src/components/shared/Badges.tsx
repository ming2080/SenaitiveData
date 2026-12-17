import React from 'react';

export const LevelBadge: React.FC<{ level: string }> = ({ level }) => {
  const norm = level.trim();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  let dot = 'bg-slate-400';

  if (norm.includes('L4') || norm.includes('核心') || norm.includes('绝密') || norm.includes('高')) {
    cls = 'bg-rose-50 text-rose-700 border-rose-200/80';
    dot = 'bg-rose-500';
  } else if (norm.includes('L3') || norm.includes('敏感') || norm.includes('机密') || norm.includes('中')) {
    cls = 'bg-amber-50 text-amber-700 border-amber-200/80';
    dot = 'bg-amber-500';
  } else if (norm.includes('L2') || norm.includes('内部') || norm.includes('秘密')) {
    cls = 'bg-sky-50 text-sky-700 border-sky-200/80';
    dot = 'bg-sky-500';
  } else if (norm.includes('L1') || norm.includes('公开') || norm.includes('低')) {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    dot = 'bg-emerald-500';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {level}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = status.trim();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (/成功|已通过|生效|已启用|已确认|合格|已归档|达标|正常|已完成|已纳管|已清理|已审批|在线/.test(s)) {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (/运行中|执行中|待|审批中|复核中|灰度|处理中|试运行|同步中/.test(s)) {
    cls = 'bg-sky-50 text-sky-700 border-sky-200';
  } else if (/冻结|暂停|已停用|草稿|未确认|部分符合|接近|需整改|观察期/.test(s)) {
    cls = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (/失败|异常|驳回|拒绝|拦截|封禁|不合格|未达标|超期|已终止|高危|违规|废止/.test(s)) {
    cls = 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${cls}`}>
      {status}
    </span>
  );
};

export function exportRowsToCsv(filename: string, headers: string[], rows: string[][]) {
  const escape = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
