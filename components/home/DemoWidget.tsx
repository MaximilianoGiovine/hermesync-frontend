'use client';

import { useState } from 'react';
import {
  LayoutDashboard, FolderKanban, Bell, Settings,
  Check, ChevronDown, MessageSquare, CloudUpload, BarChart2, Send
} from 'lucide-react';

const DEMO_STEPS = [
  { id: 1, name: 'Relevamiento',         status: 'done'    as const },
  { id: 2, name: 'Arquitectura',          status: 'done'    as const },
  { id: 3, name: 'Wireframes',            status: 'done'    as const },
  { id: 4, name: 'Diseño visual (UI)',    status: 'review'  as const },
  { id: 5, name: 'Desarrollo frontend',   status: 'pending' as const },
  { id: 6, name: 'QA y entrega',          status: 'pending' as const },
];

const DEMO_FILES = [
  { name: 'briefing-acme.pdf', size: '1.2 MB', type: 'PDF' },
  { name: 'wireframes-v1.fig', size: '8.4 MB', type: 'FIG' },
  { name: 'ui-design-v1.fig',  size: '22.1 MB', type: 'FIG' },
];

const DEMO_MESSAGES = [
  { from: 'MA', role: 'owner', text: 'El wireframe está listo, revisalo cuando puedas.' },
  { from: 'JM', role: 'client', text: '¡Perfecto! Lo reviso hoy a la tarde.' },
  { from: 'MA', role: 'owner', text: 'Subí el primer draft del diseño visual. El sistema de colores está basado en la identidad actual.' },
];

type DemoTab = 'Pasos' | 'Archivos' | 'Mensajes' | 'Actividad';

const STATUS_COLORS = {
  done:    'bg-green-500',
  review:  'bg-amber-500',
  pending: 'bg-gray-200',
};

const STATUS_TEXT = {
  done:    { badge: 'Completado',   cls: 'bg-green-100 text-green-700' },
  review:  { badge: 'En revisión',  cls: 'bg-amber-100 text-amber-700' },
  pending: { badge: 'Pendiente',    cls: 'bg-gray-100 text-gray-500'   },
};

export default function DemoWidget() {
  const [activeTab, setActiveTab] = useState<DemoTab>('Pasos');
  const [steps, setSteps] = useState(DEMO_STEPS);
  const [openStep, setOpenStep] = useState<number | null>(4);
  const [messages, setMessages] = useState(DEMO_MESSAGES);
  const [msgInput, setMsgInput] = useState('');

  const doneCount = steps.filter(s => s.status === 'done').length;
  const progress = Math.round((doneCount / steps.length) * 100);

  const markDone = (id: number) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, status: 'done' as const } : s));
    setOpenStep(null);
  };

  const sendMsg = () => {
    if (!msgInput.trim()) return;
    setMessages(prev => [...prev, { from: 'MA', role: 'owner', text: msgInput.trim() }]);
    setMsgInput('');
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-xl overflow-hidden border border-[rgba(0,0,0,0.1)] shadow-lg">
      {/* Browser bar */}
      <div className="bg-gray-100 px-4 py-2 flex items-center gap-2 border-b border-gray-200">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 bg-white rounded-md px-3 py-1 text-[11px] text-gray-400 ml-2">
          app.hermesync.com/proyectos/acme-corp
        </div>
      </div>

      {/* App */}
      <div className="flex bg-white" style={{ height: 360 }}>
        {/* Mini sidebar */}
        <div className="w-32 border-r border-gray-100 py-4 px-3 flex flex-col gap-0.5 shrink-0">
          <div className="flex items-center gap-1.5 mb-4 px-1">
            <span className="w-1.5 h-1.5 rounded-full bg-hs-purple-600" />
            <span className="text-[11px] font-medium text-gray-900">Hermesync</span>
          </div>
          {[
            { label: 'Dashboard', icon: LayoutDashboard },
            { label: 'Proyectos', icon: FolderKanban, active: true },
            { label: 'Avisos',    icon: Bell },
            { label: 'Reportes',  icon: BarChart2 },
            { label: 'Ajustes',   icon: Settings },
          ].map(({ label, icon: Icon, active }) => (
            <div key={label} className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-[11px] ${active ? 'bg-hs-purple-50 text-hs-purple-700 font-medium' : 'text-gray-400'}`}>
              <Icon className="w-3 h-3" />
              {label}
            </div>
          ))}
        </div>

        {/* Contenido */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100 px-4">
            {(['Pasos', 'Archivos', 'Mensajes', 'Actividad'] as DemoTab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2.5 px-3 text-[11px] border-b-2 -mb-px transition-colors ${
                  activeTab === tab
                    ? 'border-hs-purple-600 text-hs-purple-600 font-medium'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab: Pasos */}
          {activeTab === 'Pasos' && (
            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] text-gray-400">{doneCount}/{steps.length} completados</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-hs-purple-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="text-[11px] text-gray-400">{progress}%</span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                {steps.map(step => (
                  <div key={step.id} className="border border-gray-100 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setOpenStep(openStep === step.id ? null : step.id)}
                      className="w-full flex items-center gap-2.5 p-2.5 text-left hover:bg-gray-50 transition-colors"
                    >
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${STATUS_COLORS[step.status]}`}>
                        {step.status === 'done'
                          ? <Check className="w-2.5 h-2.5 text-white" />
                          : <span className="text-[9px] text-white">{step.id}</span>
                        }
                      </div>
                      <span className="text-[11px] text-gray-700 flex-1">{step.name}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${STATUS_TEXT[step.status].cls}`}>
                        {STATUS_TEXT[step.status].badge}
                      </span>
                      <ChevronDown className={`w-3 h-3 text-gray-300 transition-transform ${openStep === step.id ? 'rotate-180' : ''}`} />
                    </button>
                    {openStep === step.id && (
                      <div className="px-3 pb-3 border-t border-gray-50 pt-2">
                        <p className="text-[11px] text-gray-500 mb-2">Aplicación del sistema de diseño sobre los wireframes. Incluye tipografía, colores y componentes.</p>
                        {step.status !== 'done' && (
                          <button
                            onClick={() => markDone(step.id)}
                            className="text-[11px] px-2.5 py-1 bg-hs-green-50 text-hs-green-600 rounded-md border border-hs-green-600/20 hover:bg-hs-green-600 hover:text-white transition-colors"
                          >
                            Marcar completado
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Archivos */}
          {activeTab === 'Archivos' && (
            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex flex-col gap-1.5 mb-3">
                {DEMO_FILES.map(f => (
                  <div key={f.name} className="flex items-center gap-2.5 p-2 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                    <div className="w-7 h-7 bg-gray-50 rounded-md flex items-center justify-center border border-gray-100">
                      <span className="text-[8px] font-medium text-gray-400">{f.type}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-gray-700 truncate">{f.name}</p>
                      <p className="text-[10px] text-gray-400">{f.size}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border border-dashed border-gray-200 rounded-lg p-4 flex flex-col items-center gap-1 hover:border-hs-purple-400 transition-colors cursor-pointer">
                <CloudUpload className="w-4 h-4 text-gray-300" />
                <p className="text-[11px] text-gray-400">Subir archivos</p>
              </div>
            </div>
          )}

          {/* Tab: Mensajes */}
          {activeTab === 'Mensajes' && (
            <div className="flex-1 flex flex-col overflow-hidden p-4 gap-2">
              <div className="flex-1 flex flex-col gap-2 overflow-y-auto">
                {messages.map((m, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] text-white shrink-0 ${m.role === 'owner' ? 'bg-hs-purple-600' : 'bg-hs-teal-600'}`}>
                      {m.from}
                    </div>
                    <div className="bg-gray-50 rounded-lg px-2.5 py-1.5 max-w-[80%]">
                      <p className="text-[11px] text-gray-700">{m.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-2.5 py-1.5">
                <input
                  value={msgInput}
                  onChange={e => setMsgInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), sendMsg())}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 text-[11px] outline-none bg-transparent placeholder:text-gray-400"
                />
                <button onClick={sendMsg} className="p-1 bg-hs-purple-600 rounded text-white">
                  <Send className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
          )}

          {/* Tab: Actividad */}
          {activeTab === 'Actividad' && (
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  { label: 'Días activo',    value: '45' },
                  { label: 'Archivos',       value: `${DEMO_FILES.length}` },
                  { label: 'Mensajes',       value: `${messages.length}` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-2.5">
                    <p className="text-[9px] text-gray-400 uppercase tracking-wide">{label}</p>
                    <p className="text-lg font-medium text-gray-800 mt-0.5">{value}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                {[
                  { dot: 'bg-hs-teal-600',   text: 'Archivo subido: ui-design-v1.fig' },
                  { dot: 'bg-hs-purple-600', text: 'Mensaje de Juan M. recibido' },
                  { dot: 'bg-hs-green-600',  text: 'Paso 3 completado' },
                ].map((ev, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${ev.dot}`} />
                    <p className="text-[11px] text-gray-600">{ev.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
