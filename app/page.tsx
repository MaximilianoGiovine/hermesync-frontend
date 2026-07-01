'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FolderKanban, Zap, Paperclip, Bell, ChevronDown } from 'lucide-react';
import DemoWidget from '@/components/home/DemoWidget';
import FeatureCard from '@/components/home/FeatureCard';
import PricingPlan from '@/components/home/PricingPlan';

const FEATURES = [
  { icon: FolderKanban, name: 'Proyectos por pasos', description: 'Organizá cada proyecto en etapas claras que tu cliente puede seguir en tiempo real sin necesidad de reuniones.' },
  { icon: Bell,         name: 'Recordatorios automáticos', description: 'El sistema detecta cuando no hay actividad y envía avisos automáticos al cliente para mantener el flujo.' },
  { icon: Paperclip,   name: 'Entrega de archivos', description: 'Cada paso tiene su propia sección de archivos. El cliente sube lo que necesita, vos descargás sin confusiones.' },
  { icon: Zap,         name: 'Acceso con MagicLink', description: 'El cliente accede con un link seguro, sin crear cuenta ni recordar contraseñas. Simple y profesional.' },
];

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    description: 'Para empezar y probar.',
    features: [
      { text: '3 proyectos activos',        included: true  },
      { text: 'Clientes ilimitados',         included: true  },
      { text: '500 MB de almacenamiento',   included: true  },
      { text: 'Recordatorios automáticos',  included: false },
      { text: 'Reportes',                   included: false },
    ],
    cta: 'Empezar gratis',
  },
  {
    name: 'Pro',
    price: '$12',
    period: '/mes',
    description: 'Para freelancers activos.',
    features: [
      { text: '20 proyectos activos',        included: true },
      { text: 'Clientes ilimitados',          included: true },
      { text: '10 GB de almacenamiento',     included: true },
      { text: 'Recordatorios automáticos',   included: true },
      { text: 'Reportes básicos',            included: true },
    ],
    cta: 'Empezar con Pro',
    featured: true,
  },
  {
    name: 'Agency',
    price: '$39',
    period: '/mes',
    description: 'Para agencias y equipos.',
    features: [
      { text: 'Proyectos ilimitados',        included: true },
      { text: 'Clientes ilimitados',         included: true },
      { text: '100 GB de almacenamiento',   included: true },
      { text: 'Recordatorios automáticos',  included: true },
      { text: 'Reportes avanzados + export',included: true },
    ],
    cta: 'Contactar ventas',
  },
];

const FAQS = [
  { q: '¿El cliente necesita crear una cuenta?', a: 'No. El cliente accede con un MagicLink único que vos generás. No necesita registrarse ni recordar contraseñas.' },
  { q: '¿Qué pasa cuando llego al límite del plan Free?', a: 'Podés seguir usando los proyectos existentes, pero no podrás crear nuevos hasta que pases a un plan pago o archives proyectos completados.' },
  { q: '¿Puedo cancelar en cualquier momento?', a: 'Sí. No hay contratos ni permanencia mínima. Cancelás desde tu cuenta y seguís con acceso hasta el fin del período pagado.' },
  { q: '¿Cómo funciona el almacenamiento de archivos?', a: 'Los archivos se almacenan de forma segura en la nube. Cada proyecto tiene su propio espacio y podés ver el uso total desde tu cuenta.' },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <header className="sticky top-0 bg-white border-b border-[rgba(0,0,0,0.08)] z-50">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-hs-purple-600" />
            <span className="text-sm font-medium text-gray-900">Hermesync</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {['Producto', 'Precios', 'FAQ'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                {item}
              </a>
            ))}
          </nav>
          <Link
            href="/login"
            className="text-sm border border-[rgba(0,0,0,0.12)] px-4 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
          >
            Iniciar sesión
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-hs-purple-50 text-hs-purple-800 text-xs font-medium px-3 py-1.5 rounded-full mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-hs-purple-600" />
          Gestión de clientes profesional
        </div>
        <h1 className="text-3xl font-medium text-gray-900 mb-4 leading-tight max-w-2xl mx-auto">
          Tu cliente siempre sabe{' '}
          <em className="not-italic text-hs-purple-600">en qué punto están.</em>
        </h1>
        <p className="text-sm text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
          Organizá tus proyectos por etapas, compartí el progreso con tus clientes y eliminá los
          mails de "¿cómo va todo?" para siempre.
        </p>
        <div className="flex items-center justify-center gap-3 mb-16">
          <Link
            href="/login"
            className="px-5 py-2.5 bg-hs-purple-600 text-white text-sm font-medium rounded-lg hover:bg-hs-purple-800 transition-colors"
          >
            Empieza gratis
          </Link>
          <Link
            href="/dashboard"
            className="px-5 py-2.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            Ver demo →
          </Link>
        </div>

        {/* Demo interactiva */}
        <DemoWidget />
      </section>

      {/* Features */}
      <section id="producto" className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-[10px] font-medium text-hs-purple-600 tracking-widest uppercase">Funcionalidades</span>
            <h2 className="text-lg font-medium text-gray-900 mt-2">
              Todo lo que necesitás para trabajar con clientes
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {FEATURES.map((f) => <FeatureCard key={f.name} {...f} />)}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="precios" className="bg-gray-50 py-20 border-t border-[rgba(0,0,0,0.06)]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-[10px] font-medium text-hs-purple-600 tracking-widest uppercase">Planes</span>
            <h2 className="text-lg font-medium text-gray-900 mt-2">Simple, sin sorpresas</h2>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {PLANS.map((plan) => <PricingPlan key={plan.name} plan={plan} />)}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20">
        <div className="max-w-2xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-[10px] font-medium text-hs-purple-600 tracking-widest uppercase">FAQ</span>
            <h2 className="text-lg font-medium text-gray-900 mt-2">Preguntas frecuentes</h2>
          </div>
          <div className="flex flex-col">
            {FAQS.map((faq, i) => (
              <div key={i} className="border-b border-[rgba(0,0,0,0.06)] last:border-0">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between py-4 text-left"
                >
                  <span className="text-sm text-gray-800">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 shrink-0 ml-4 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <p className="text-sm text-gray-500 pb-4 leading-relaxed">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[rgba(0,0,0,0.08)] py-8">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-hs-purple-600" />
            <span className="text-sm font-medium text-gray-900">Hermesync</span>
          </div>
          <p className="text-xs text-gray-400">© 2025 Hermesync. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
