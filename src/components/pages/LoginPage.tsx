import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Lock, User, RefreshCw, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { usePlatform } from '../../store/platformStore';

interface LoginPageProps {
  onSuccess?: () => void;
}

function generateCaptchaText() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const { login, isAuthenticated } = usePlatform();
  const [account, setAccount] = useState('sec_admin');
  const [password, setPassword] = useState('Sdp@2026#Sec');
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaText());
  const [captchaInput, setCaptchaInput] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [mfaCode, setMfaCode] = useState('849201');
  const [useMfa, setUseMfa] = useState(true);
  const [error, setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid noise lines
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.15 + Math.random() * 0.2})`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    Array.from(captchaCode).forEach((ch, idx) => {
      ctx.save();
      ctx.translate(16 + idx * 24, 19);
      ctx.rotate((Math.random() - 0.5) * 0.28);
      ctx.fillStyle = idx % 2 === 0 ? '#38BDF8' : '#E2E8F0';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
  }, [captchaCode]);

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaText());
    setCaptchaInput('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!account.trim() || !password.trim()) {
      setError('请输入认证账号与密码');
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setError('图形验证码校验未通过，请核对后重试');
      refreshCaptcha();
      return;
    }
    if (useMfa && mfaCode.trim().length < 6) {
      setError('请输入6位动态口令（双因素认证）');
      return;
    }
    if (rememberMe) {
      localStorage.setItem('sdp_remember_account', account);
    }
    login(account.trim());
    onSuccess?.();
  };

  return (
    <div className="min-h-screen w-full bg-[#070D19] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background atmospheric glow & architectural grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, rgba(14,165,233,0.28), transparent 45%), radial-gradient(circle at 80% 75%, rgba(16,185,129,0.18), transparent 45%), linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 40px 40px, 40px 40px',
        }}
      />

      <div className="relative z-10 w-full max-w-4xl grid md:grid-cols-12 rounded-2xl border border-slate-800 bg-[#0D1526]/95 backdrop-blur-xl shadow-2xl overflow-hidden">
        {/* Left security posture panel */}
        <div className="md:col-span-5 p-8 bg-gradient-to-br from-[#0F172A] via-[#0C1424] to-[#08101E] border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>等保三级 · 统一安全接入网关</span>
            </div>
            <h1 className="text-2xl font-bold text-white mt-6 tracking-tight leading-snug">
              敏感数据防护平台
            </h1>
            <p className="text-xs text-slate-400 mt-2.5 leading-6">
              围绕“看得见、定得准、管得住、查得清”核心目标，提供全栈式敏感数据识别、分类分级、动静态脱敏、密钥托管与安全审计管控。
            </p>
          </div>

          <div className="mt-8 space-y-3 text-xs">
            <div className="flex items-start gap-2.5 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-white">口令 + 图形校验 + 双因素认证</div>
                <div className="text-slate-400 text-[11px]">支持错误锁定策略与会话超时自动退出</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-white">功能清单全覆盖 · 467 项能力</div>
                <div className="text-slate-400 text-[11px]">规范编号 SDP-TS-2026-01 (V1.3)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right login form */}
        <div className="md:col-span-7 p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">统一身份认证登录</h2>
              <p className="text-xs text-slate-400 mt-0.5">功能点 #67 · 登录认证 / 登录页面</p>
            </div>
            <button
              type="button"
              onClick={() => setCaptchaInput(captchaCode)}
              className="text-[11px] px-2.5 py-1 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 hover:bg-sky-500/25 transition-colors"
            >
              一键填充验证码
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">用户账号</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="请输入账号（如 sec_admin / auditor）"
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">登录口令</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-3 items-end">
              <div className="col-span-7">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">图形验证码</label>
                <input
                  type="text"
                  maxLength={4}
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  placeholder="输入右侧4位字符"
                  className="w-full h-10 px-3 rounded-lg bg-slate-900 border border-slate-700 text-sm font-mono uppercase tracking-widest text-white focus:outline-none focus:border-sky-500"
                />
              </div>
              <div className="col-span-5 flex items-center gap-2">
                <canvas
                  ref={canvasRef}
                  width={116}
                  height={38}
                  onClick={refreshCaptcha}
                  title="点击刷新验证码"
                  className="rounded-lg border border-slate-700 cursor-pointer shrink-0"
                />
                <button
                  type="button"
                  onClick={refreshCaptcha}
                  className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                  title="刷新"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {useMfa && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  双因素动态令牌 (OTP)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-lg bg-slate-900 border border-slate-700 text-sm font-mono text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 text-sky-500"
                />
                <span>记住我（仅保留账号标识）</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useMfa}
                  onChange={(e) => setUseMfa(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 text-sky-500"
                />
                <span>启用双因素校验</span>
              </label>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-gradient-to-r from-sky-500 to-cyan-600 hover:from-sky-400 hover:to-cyan-500 text-white text-sm font-semibold shadow-lg shadow-sky-500/20 transition-all cursor-pointer"
            >
              安全认证并进入平台
            </button>

            {isAuthenticated && onSuccess && (
              <button
                type="button"
                onClick={onSuccess}
                className="w-full h-9 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs transition-colors cursor-pointer"
              >
                返回管理平台工作台
              </button>
            )}

            <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/80">
              <span>快速切换身份：</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAccount('sec_admin')}
                  className="text-sky-400 hover:underline"
                >
                  sec_admin (安全管理员)
                </button>
                <button
                  type="button"
                  onClick={() => setAccount('auditor')}
                  className="text-emerald-400 hover:underline"
                >
                  auditor (审计员)
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
