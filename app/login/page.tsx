'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Zap, ArrowLeft, CheckCircle } from 'lucide-react';
import { login, register } from '@/lib/api/auth';

type View = 'login' | 'register' | 'magic';

function PasswordStrength({ password }: { password: string }) {
  const hasLength  = password.length >= 8;
  const hasUpper   = /[A-Z]/.test(password);
  const hasNumber  = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const score = [hasLength, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;

  const labels = ['', 'Muy débil', 'Débil', 'Regular', 'Fuerte'];
  const segColors = [
    score >= 1 ? (score === 1 ? 'bg-hs-red-600' : score === 2 ? 'bg-hs-amber-600' : 'bg-hs-green-600') : 'bg-gray-100',
    score >= 2 ? (score === 2 ? 'bg-hs-amber-600' : 'bg-hs-green-600') : 'bg-gray-100',
    score >= 3 ? 'bg-hs-green-600' : 'bg-gray-100',
    score >= 4 ? 'bg-hs-green-600' : 'bg-gray-100',
  ];

  if (!password) return null;
  return (
    <div className="mt-1.5">
      <div className="flex gap-1 mb-1">
        {segColors.map((c, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors duration-200 ${c}`} />
        ))}
      </div>
      <p className={`text-[11px] ${score <= 1 ? 'text-hs-red-600' : score <= 2 ? 'text-hs-amber-600' : 'text-hs-green-600'}`}>
        {labels[score]}
      </p>
    </div>
  );
}

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

const MINI_STEPS = [
  { id: '1', number: 1, name: 'Relevamiento y briefing',  status: 'done'    },
  { id: '2', number: 2, name: 'Arquitectura de información', status: 'done' },
  { id: '3', number: 3, name: 'Wireframes',               status: 'done'    },
  { id: '4', number: 4, name: 'Diseño visual (UI)',        status: 'review'  },
];

export default function LoginPage() {
  const router = useRouter();
  const [view, setView] = useState<View>('login');

  // Login
  const [loginEmail, setLoginEmail]     = useState('');
  const [loginPass, setLoginPass]       = useState('');
  const [showPass, setShowPass]         = useState(false);
  const [loading, setLoading]           = useState(false);
  const [loginError, setLoginError]     = useState('');

  // Register
  const [regName, setRegName]           = useState('');
  const [regEmail, setRegEmail]         = useState('');
  const [regPass, setRegPass]           = useState('');
  const [showRegPass, setShowRegPass]   = useState(false);
  const [regLoading, setRegLoading]     = useState(false);
  const [regError, setRegError]         = useState('');

  // Magic
  const [magicEmail, setMagicEmail]     = useState('');
  const [magicSent, setMagicSent]       = useState(false);

  const handleLogin = async () => {
    if (!loginEmail || !loginPass) return;
    setLoading(true);
    setLoginError('');
    try {
      await login(loginEmail, loginPass);
      router.push('/dashboard');
    } catch (e) {
      setLoginError((e as Error).message ?? 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!regName || !isValidEmail(regEmail) || regPass.length < 8) return;
    setRegLoading(true);
    setRegError('');
    try {
      await register(regEmail, regPass, regName);
      router.push('/dashboard');
    } catch (e) {
      setRegError((e as Error).message ?? 'Error al crear la cuenta');
    } finally {
      setRegLoading(false);
    }
  };

  const handleMagicSend = () => {
    if (isValidEmail(magicEmail)) setMagicSent(true);
  };

  return (
    <div className="min-h-screen flex">
      {/* Panel izquierdo */}
      <div className="w-1/2 flex flex-col justify-center px-16 py-12">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-1.5 mb-10">
          <span className="w-2 h-2 rounded-full bg-hs-purple-600" />
          <span className="text-sm font-medium text-gray-900">Hermesync</span>
        </Link>

        {view === 'login' && (
          <div className="max-w-sm w-full">
            <h1 className="text-2xl font-medium text-gray-900 mb-1">Bienvenido de vuelta</h1>
            <p className="text-sm text-gray-400 mb-7">Iniciá sesión en tu cuenta.</p>

            {/* Tabs */}
            <div className="flex border-b border-gray-100 mb-6">
              {(['login', 'register'] as View[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`pb-2 px-1 mr-5 text-sm transition-colors border-b-2 -mb-px ${
                    view === v
                      ? 'text-hs-purple-600 border-hs-purple-600 font-medium'
                      : 'text-gray-400 border-transparent hover:text-gray-700'
                  }`}
                >
                  {v === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              {/* Email */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="tu@email.com"
                    className={`w-full pl-9 pr-3 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                      loginEmail && !isValidEmail(loginEmail)
                        ? 'border-hs-red-600 focus:border-hs-red-600'
                        : loginEmail && isValidEmail(loginEmail)
                        ? 'border-hs-green-600'
                        : 'border-[rgba(0,0,0,0.12)] focus:border-hs-purple-400'
                    }`}
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-gray-500">Contraseña</label>
                  <button
                    onClick={() => setView('magic')}
                    className="text-xs text-hs-purple-600 hover:text-hs-purple-800 transition-colors"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pr-10 pl-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400 transition-colors"
                  />
                  <button
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="text-xs text-hs-red-600 bg-hs-red-50 px-3 py-2 rounded-lg">{loginError}</p>
              )}

              <button
                onClick={handleLogin}
                disabled={loading || !loginEmail || !loginPass}
                className="w-full py-2.5 bg-hs-purple-600 text-white text-sm font-medium rounded-lg hover:bg-hs-purple-800 disabled:opacity-60 transition-colors"
              >
                {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs text-gray-400">o continuá con</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>

              <button
                onClick={() => setView('magic')}
                className="w-full py-2.5 border border-[rgba(0,0,0,0.12)] text-sm text-gray-600 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4 text-hs-amber-600" />
                Acceder con MagicLink
              </button>
            </div>

            <p className="text-xs text-gray-400 text-center mt-6">
              ¿No tenés cuenta?{' '}
              <button onClick={() => setView('register')} className="text-hs-purple-600 hover:underline">
                Crea una gratis
              </button>
            </p>
          </div>
        )}

        {view === 'register' && (
          <div className="max-w-sm w-full">
            <h1 className="text-2xl font-medium text-gray-900 mb-1">Crear cuenta</h1>
            <p className="text-sm text-gray-400 mb-7">Empezá gratis, sin tarjeta.</p>

            {/* Tabs */}
            <div className="flex border-b border-gray-100 mb-6">
              {(['login', 'register'] as View[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`pb-2 px-1 mr-5 text-sm transition-colors border-b-2 -mb-px ${
                    view === v
                      ? 'text-hs-purple-600 border-hs-purple-600 font-medium'
                      : 'text-gray-400 border-transparent hover:text-gray-700'
                  }`}
                >
                  {v === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Nombre</label>
                <input
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Tu nombre"
                  className={`w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                    regName && regName.length < 2
                      ? 'border-hs-red-600'
                      : regName.length >= 2
                      ? 'border-hs-green-600'
                      : 'border-[rgba(0,0,0,0.12)] focus:border-hs-purple-400'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">Email</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className={`w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
                    regEmail && !isValidEmail(regEmail)
                      ? 'border-hs-red-600'
                      : regEmail && isValidEmail(regEmail)
                      ? 'border-hs-green-600'
                      : 'border-[rgba(0,0,0,0.12)] focus:border-hs-purple-400'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">Contraseña</label>
                <div className="relative">
                  <input
                    type={showRegPass ? 'text' : 'password'}
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    className="w-full pr-10 pl-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400 transition-colors"
                  />
                  <button
                    onClick={() => setShowRegPass(!showRegPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
                  >
                    {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <PasswordStrength password={regPass} />
              </div>

              {regError && (
                <p className="text-xs text-hs-red-600 bg-hs-red-50 px-3 py-2 rounded-lg">{regError}</p>
              )}

              <button
                onClick={handleRegister}
                disabled={regLoading || !regName || !isValidEmail(regEmail) || regPass.length < 8}
                className="w-full py-2.5 bg-hs-purple-600 text-white text-sm font-medium rounded-lg hover:bg-hs-purple-800 disabled:opacity-60 transition-colors"
              >
                {regLoading ? 'Creando cuenta...' : 'Crear cuenta gratuita'}
              </button>

              <p className="text-[11px] text-gray-400 text-center">
                Al registrarte aceptás los{' '}
                <span className="text-gray-600 underline cursor-pointer">Términos de uso</span>
                {' '}y la{' '}
                <span className="text-gray-600 underline cursor-pointer">Política de privacidad</span>.
              </p>
            </div>
          </div>
        )}

        {view === 'magic' && (
          <div className="max-w-sm w-full">
            <button
              onClick={() => setView('login')}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mb-8 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al login
            </button>

            <h1 className="text-2xl font-medium text-gray-900 mb-1">Accedé sin contraseña</h1>
            <p className="text-sm text-gray-400 mb-7">
              Te enviamos un link seguro a tu correo para entrar directamente.
            </p>

            {!magicSent ? (
              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Email</label>
                  <input
                    type="email"
                    value={magicEmail}
                    onChange={(e) => setMagicEmail(e.target.value)}
                    placeholder="tu@email.com"
                    className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400 transition-colors"
                  />
                </div>
                <button
                  onClick={handleMagicSend}
                  disabled={!isValidEmail(magicEmail)}
                  className="w-full py-2.5 bg-hs-purple-600 text-white text-sm font-medium rounded-lg hover:bg-hs-purple-800 disabled:opacity-40 transition-colors"
                >
                  Enviar MagicLink
                </button>
              </div>
            ) : (
              <div className="bg-hs-green-50 border border-hs-green-600/20 rounded-lg p-5 flex flex-col items-center text-center gap-3">
                <div className="w-10 h-10 rounded-full bg-hs-green-600 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-hs-green-600">Revisá tu correo</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Te enviamos un link de acceso a <strong>{magicEmail}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setMagicSent(false)}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors underline"
                >
                  No lo recibí, reenviar
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Panel derecho */}
      <div className="w-1/2 bg-hs-purple-600 flex flex-col justify-center px-12 py-12">
        <span className="text-[10px] font-medium text-hs-purple-200 tracking-widest uppercase mb-4">Vista previa</span>
        <h2 className="text-2xl font-medium text-white mb-2 leading-tight">
          Tu cliente siempre sabe<br />
          <span className="text-hs-purple-200">en qué punto están.</span>
        </h2>
        <p className="text-sm text-hs-purple-200 mb-8">Proyectos claros, clientes felices.</p>

        {/* Mini dashboard */}
        <div className="bg-hs-purple-800 rounded-xl p-5">
          <p className="text-xs font-medium text-hs-purple-100 mb-3">Rediseño web Acme Corp</p>
          <div className="flex flex-col gap-2">
            {MINI_STEPS.map((step) => (
              <div key={step.id} className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  step.status === 'done' ? 'bg-hs-green-600' :
                  step.status === 'review' ? 'bg-hs-amber-600' :
                  step.status === 'active' ? 'bg-hs-purple-400' :
                  'bg-hs-purple-900'
                }`}>
                  {step.status === 'done'
                    ? <span className="text-[8px] text-white">✓</span>
                    : <span className="text-[8px] text-white">{step.number}</span>
                  }
                </div>
                <span className={`text-xs ${step.status === 'pending' ? 'text-hs-purple-400' : 'text-hs-purple-100'}`}>
                  {step.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        <div className="mt-8 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-hs-purple-400 flex items-center justify-center text-white text-xs font-medium">
            JM
          </div>
          <div>
            <p className="text-xs text-white font-medium">Juan M.</p>
            <p className="text-[11px] text-hs-purple-300">Director · Acme Corp</p>
          </div>
          <blockquote className="ml-auto text-xs text-hs-purple-200 italic max-w-[180px]">
            "Saber en qué paso estoy sin tener que preguntar es un cambio total."
          </blockquote>
        </div>
      </div>
    </div>
  );
}
