import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  RefreshCw,
  KeyRound,
  AlertCircle,
  Eye,
  EyeOff,
  Fingerprint,
  Building2,
  FileCheck2,
  DatabaseZap,
  ScanSearch,
  ArrowRight,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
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
  const [loginTab, setLoginTab] = useState<'password' | 'sso'>('password');
  const [account, setAccount] = useState(() => localStorage.getItem('sdp_remember_account') || 'sec_admin');
  const [password, setPassword] = useState('Sdp@2026#Sec');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaText());
  const [captchaInput, setCaptchaInput] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [mfaCode, setMfaCode] = useState('849201');
  const [useMfa, setUseMfa] = useState(true);
  const [caPin, setCaPin] = useState('123456');
  const [ssoDetecting, setSsoDetecting] = useState(false);
  const [error, setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clean light slate-blue canvas suited for white enterprise form
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#EFF6FF');
    grad.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle security wave lines
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(30, 64, 175, ${0.12 + Math.random() * 0.14})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, Math.random() * canvas.height);
      ctx.bezierCurveTo(
        canvas.width * 0.3,
        Math.random() * canvas.height,
        canvas.width * 0.7,
        Math.random() * canvas.height,
        canvas.width,
        Math.random() * canvas.height
      );
      ctx.stroke();
    }

    // Interference dots
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1.5, 1.5);
    }

    ctx.font = 'bold 21px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    const colors = ['#0F296B', '#1D4ED8', '#0369A1', '#1E293B'];
    Array.from(captchaCode).forEach((ch, idx) => {
      ctx.save();
      ctx.translate(18 + idx * 24, 21 + (Math.random() - 0.5) * 3);
      ctx.rotate((Math.random() - 0.5) * 0.25);
      ctx.fillStyle = colors[idx % colors.length];
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
  }, [captchaCode, loginTab]);

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaText());
    setCaptchaInput('');
    setError('');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!account.trim() || !password.trim()) {
      setError('请输入认证账号与登录口令');
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setError('图形验证码校验未通过，请核对后重新输入');
      refreshCaptcha();
      return;
    }
    if (useMfa && mfaCode.trim().length < 6) {
      setError('请输入 6 位双因素动态口令 (OTP)');
      return;
    }
    if (rememberMe) {
      localStorage.setItem('sdp_remember_account', account.trim());
    } else {
      localStorage.removeItem('sdp_remember_account');
    }
    login(account.trim());
    onSuccess?.();
  };

  const handleSsoLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!caPin.trim() || caPin.trim().length < 6) {
      setError('请输入 6 位以上数字证书 PIN 码');
      return;
    }
    setSsoDetecting(true);
    setTimeout(() => {
      setSsoDetecting(false);
      login(account.trim() || 'sec_admin');
      onSuccess?.();
    }, 550);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#081A3E] text-slate-900 relative overflow-hidden">
      {/* Authoritative Government/Enterprise Deep Navy Gradient + Geometric Architectural Grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 15% 20%, rgba(29, 78, 216, 0.42), transparent 65%), radial-gradient(ellipse 70% 55% at 88% 82%, rgba(14, 165, 233, 0.22), transparent 60%), linear-gradient(155deg, #061433 0%, #0A2255 52%, #07193E 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148, 163, 184, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.12) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Top Institutional Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-6 pb-2 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-blue-700 p-[1px] shadow-lg shadow-blue-950/50">
            <div className="w-full h-full rounded-[11px] bg-[#0B2358] flex items-center justify-center">
              <ShieldCheck className="w-5.5 h-5.5 text-sky-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-bold tracking-wide text-white">敏感数据防护平台</span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded bg-sky-400/15 border border-sky-300/30 text-[10.5px] font-mono text-sky-200 tracking-wider">
                V1.3 政企版
              </span>
            </div>
            <div className="text-[11px] font-mono text-blue-200/75 tracking-widest uppercase">
              Sensitive Data Protection Platform
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-[11.5px] text-blue-100/85">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/8 border border-white/15 backdrop-blur-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            等保三级安全基线
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/8 border border-white/15">
            国密 SM3 / SM4 支持
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/8 border border-white/15">
            《数据安全法》《个保法》合规
          </span>
        </div>
      </header>

      {/* Main Split Portal */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-6 py-6 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Side: Authoritative Security Posture & Architecture Showcase */}
          <div className="lg:col-span-6 text-white space-y-6 pr-0 lg:pr-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-sky-400/30 text-sky-200 text-xs font-medium">
                <Building2 className="w-3.5 h-3.5" />
                <span>政企数据要素安全流通与合规底座</span>
              </div>
              <h1 className="text-3xl sm:text-[34px] font-bold leading-tight tracking-tight text-white">
                看得见 · 定得准 · 管得住 · 查得清
              </h1>
              <p className="text-sm text-blue-100/80 leading-7 max-w-xl">
                面向政务机构、央国企及大型企事业单位，提供从敏感资产发现、L1–L4 分类分级、动静态脱敏加密到外发水印溯源的全生命周期数据安全管控。
              </p>
            </div>

            {/* Bespoke Security Topology Illustration Card */}
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between text-xs border-b border-white/10 pb-3">
                <span className="font-semibold text-sky-100">平台六层纵深防护体系</span>
                <span className="font-mono text-[11px] text-sky-300">SDP-TS-2026-01</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  {
                    icon: <ScanSearch className="w-4 h-4 text-sky-300" />,
                    title: '精准识别与分类分级',
                    desc: '字段特征+内容指纹识别，L1–L4 四级动态映射定级',
                  },
                  {
                    icon: <DatabaseZap className="w-4 h-4 text-emerald-300" />,
                    title: '动静态脱敏与国密加密',
                    desc: '7类脱敏算法引擎，动态代理附加时延 ≤50ms',
                  },
                  {
                    icon: <FileCheck2 className="w-4 h-4 text-amber-300" />,
                    title: '外发管控与双水印溯源',
                    desc: '100% 审批登记，明暗双水印全链路防泄密',
                  },
                  {
                    icon: <Cpu className="w-4 h-4 text-cyan-300" />,
                    title: '全量审计与信创适配',
                    desc: '操作留痕不可篡改，适配主流及国产信创数据库',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-3 rounded-xl bg-slate-950/35 border border-white/10 flex items-start gap-2.5"
                  >
                    <div className="p-1.5 rounded-lg bg-white/10 shrink-0 mt-0.5">{item.icon}</div>
                    <div>
                      <div className="font-semibold text-white">{item.title}</div>
                      <div className="text-[11px] text-blue-100/70 mt-0.5 leading-relaxed">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side: Clean Porcelain White Enterprise Login Card */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-[460px] rounded-2xl bg-white shadow-[0_24px_60px_-15px_rgba(2,12,38,0.65)] border border-slate-200/80 overflow-hidden">
              {/* Top Royal Blue Accent Line */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#0A2463] via-[#1D4ED8] to-[#0284C7]" />

              <div className="p-7 sm:p-8">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">统一身份认证</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      请使用本单位授权账号或数字证书安全接入平台
                    </p>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/80 font-mono text-[10.5px] font-semibold">
                    SSL/TLS 加密
                  </span>
                </div>

                {/* Auth Mode Switcher Tabs */}
                <div className="mt-5 grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/70 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginTab('password');
                      setError('');
                    }}
                    className={`py-2 rounded-lg transition-all cursor-pointer ${
                      loginTab === 'password'
                        ? 'bg-white text-blue-900 font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    账号密码登录
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginTab('sso');
                      setError('');
                    }}
                    className={`py-2 rounded-lg transition-all cursor-pointer ${
                      loginTab === 'sso'
                        ? 'bg-white text-blue-900 font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    统一门户 / CA 证书
                  </button>
                </div>

                {loginTab === 'password' ? (
                  <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="login-account"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        登录账号
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-account"
                          name="username"
                          type="text"
                          autoComplete="username"
                          value={account}
                          onChange={(e) => setAccount(e.target.value)}
                          placeholder="请输入账号（如 sec_admin / data_owner / auditor）"
                          className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        登录口令
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="请输入登录密码"
                          className="w-full h-10 pl-10 pr-10 rounded-lg border border-slate-300 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? '隐藏口令' : '显示口令'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="login-captcha"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          图形验证码
                        </label>
                        <button
                          type="button"
                          onClick={() => setCaptchaInput(captchaCode)}
                          className="text-[11px] text-blue-700 hover:text-blue-900 font-medium hover:underline cursor-pointer"
                        >
                          自动填入验证码
                        </button>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <input
                          id="login-captcha"
                          name="captcha"
                          type="text"
                          maxLength={4}
                          autoComplete="off"
                          value={captchaInput}
                          onChange={(e) => setCaptchaInput(e.target.value)}
                          placeholder="4位验证码"
                          className="flex-1 min-w-0 h-10 px-3 rounded-lg border border-slate-300 bg-slate-50/50 text-sm font-mono uppercase tracking-[0.25em] text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                        />
                        <canvas
                          ref={canvasRef}
                          width={116}
                          height={40}
                          onClick={refreshCaptcha}
                          title="点击刷新验证码"
                          className="rounded-lg border border-slate-300 cursor-pointer shrink-0"
                        />
                        <button
                          type="button"
                          onClick={refreshCaptcha}
                          title="刷新图形验证码"
                          className="h-10 w-10 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 shrink-0 cursor-pointer"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {useMfa && (
                      <div>
                        <label
                          htmlFor="login-mfa"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          双因素动态口令 (OTP)
                        </label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            id="login-mfa"
                            name="otp"
                            type="text"
                            autoComplete="one-time-code"
                            value={mfaCode}
                            onChange={(e) => setMfaCode(e.target.value)}
                            className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 bg-slate-50/50 text-sm font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <label htmlFor="remember-me" className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                        <input
                          id="remember-me"
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                        />
                        <span>记住账号</span>
                      </label>
                      <label htmlFor="enable-mfa" className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer">
                        <input
                          id="enable-mfa"
                          type="checkbox"
                          checked={useMfa}
                          onChange={(e) => setUseMfa(e.target.checked)}
                          className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                        />
                        <span>双因素校验</span>
                      </label>
                    </div>

                    {error && (
                      <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full h-10.5 rounded-lg bg-gradient-to-r from-[#0F2C76] via-[#1D4ED8] to-[#0284C7] hover:brightness-110 text-white text-sm font-semibold shadow-md shadow-blue-900/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>安全登录管理平台</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSsoLogin} className="mt-5 space-y-4">
                    <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-2 text-xs">
                      <div className="flex items-center gap-2 font-semibold text-blue-950">
                        <Fingerprint className="w-4.5 h-4.5 text-blue-700" />
                        <span>已检测到政务/企业 CA 数字证书及统一门户会话</span>
                      </div>
                      <div className="text-slate-600 font-mono text-[11px] space-y-0.5 pl-6">
                        <div>证书主体：CN=张伟(数据安全管理部), O=政务云安全中心</div>
                        <div>颁发机构：CFCA / 国家电子政务外网 CA</div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="ca-pin"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        UKey / 数字证书 PIN 码
                      </label>
                      <input
                        id="ca-pin"
                        type="password"
                        value={caPin}
                        onChange={(e) => setCaPin(e.target.value)}
                        placeholder="请输入证书介质 PIN 码"
                        className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-slate-50/50 text-sm font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    {error && (
                      <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={ssoDetecting}
                      className="w-full h-10.5 rounded-lg bg-gradient-to-r from-[#0F2C76] to-[#1D4ED8] hover:brightness-110 text-white text-sm font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{ssoDetecting ? '正在校验证书链与单点令牌...' : '验证 CA 证书并一键登录'}</span>
                    </button>
                  </form>
                )}

                {isAuthenticated && onSuccess && (
                  <button
                    type="button"
                    onClick={onSuccess}
                    className="w-full mt-3 h-9 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-medium transition-colors cursor-pointer"
                  >
                    返回管理平台工作台
                  </button>
                )}

                {/* Quick Role Switcher for Demo/Evaluation */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>演示身份快捷填入：</span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { acc: 'sec_admin', label: '安全管理员' },
                      { acc: 'data_owner', label: '数据Owner' },
                      { acc: 'auditor', label: '审计员' },
                    ].map((role) => (
                      <button
                        key={role.acc}
                        type="button"
                        onClick={() => {
                          setAccount(role.acc);
                          setCaptchaInput(captchaCode);
                          setError('');
                        }}
                        className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                          account === role.acc
                            ? 'border-blue-300 bg-blue-50 text-blue-800 font-semibold'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {role.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Institutional Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-200/70">
        <span>敏感数据防护平台 · 严禁未授权接入与违规导出操作</span>
        <span className="font-mono">推荐分辨率 ≥ 1366×768 · 支持统信 UOS / 麒麟 / 主流现代浏览器</span>
      </footer>
    </div>
  );
};
