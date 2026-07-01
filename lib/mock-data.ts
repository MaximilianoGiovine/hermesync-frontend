export type StepStatus = 'pending' | 'active' | 'review' | 'done';
export type ProjectStatus = 'active' | 'review' | 'done' | 'paused';

export interface Comment {
  id: string;
  authorName: string;
  authorInitials: string;
  authorRole: 'owner' | 'client';
  text: string;
  timestamp: string;
  isAutomatic?: boolean;
}

export interface FileItem {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
  type: 'pdf' | 'doc' | 'img' | 'fig' | 'other';
}

export interface Step {
  id: string;
  number: number;
  name: string;
  description: string;
  status: StepStatus;
  dueDate: string;
  files: FileItem[];
  comments: Comment[];
  completedAt?: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  initials: string;
}

export interface Project {
  id: string;
  name: string;
  client: Client;
  status: ProjectStatus;
  progress: number;
  dueDate: string;
  steps: Step[];
  color: string;
  createdAt: string;
}

const makiComments: Comment[] = [
  {
    id: 'c1',
    authorName: 'Maki',
    authorInitials: 'MA',
    authorRole: 'owner',
    text: 'Hola Juan, el wireframe está listo. Revisalo cuando puedas y dejame saber si hay algún cambio.',
    timestamp: '2025-06-18T10:30:00Z',
  },
  {
    id: 'c2',
    authorName: 'Juan M.',
    authorInitials: 'JM',
    authorRole: 'client',
    text: 'Perfecto, lo reviso hoy a la tarde y te comento.',
    timestamp: '2025-06-18T14:15:00Z',
  },
  {
    id: 'c3',
    authorName: 'Sistema',
    authorInitials: 'SIS',
    authorRole: 'owner',
    text: 'Recordatorio automático enviado a Juan M.',
    timestamp: '2025-06-20T09:00:00Z',
    isAutomatic: true,
  },
  {
    id: 'c4',
    authorName: 'Juan M.',
    authorInitials: 'JM',
    authorRole: 'client',
    text: 'Aprobado. El logo debería ser un poco más grande en desktop pero el resto está perfecto.',
    timestamp: '2025-06-20T11:45:00Z',
  },
];

export const projects: Project[] = [
  {
    id: 'proj-1',
    name: 'Rediseño web Acme Corp',
    client: {
      id: 'cli-1',
      name: 'Juan M.',
      company: 'Acme Corp',
      email: 'juan.martinez@acme.com',
      initials: 'JM',
    },
    status: 'review',
    progress: 55,
    dueDate: '2025-07-15',
    color: '#534AB7',
    createdAt: '2025-05-01',
    steps: [
      {
        id: 'step-1-1',
        number: 1,
        name: 'Relevamiento y briefing',
        description: 'Reunión inicial con el cliente para relevar necesidades, objetivos de negocio y referencias visuales del proyecto.',
        status: 'done',
        dueDate: '2025-05-15',
        completedAt: '2025-05-14',
        files: [
          { id: 'f1', name: 'briefing-acme.pdf', size: '1.2 MB', uploadedAt: '2025-05-14', type: 'pdf' },
        ],
        comments: [],
      },
      {
        id: 'step-1-2',
        number: 2,
        name: 'Arquitectura de información',
        description: 'Definición de la estructura de páginas, flujos de usuario y sitemap del nuevo sitio.',
        status: 'done',
        dueDate: '2025-05-28',
        completedAt: '2025-05-27',
        files: [
          { id: 'f2', name: 'sitemap-v2.fig', size: '3.8 MB', uploadedAt: '2025-05-27', type: 'fig' },
        ],
        comments: [],
      },
      {
        id: 'step-1-3',
        number: 3,
        name: 'Wireframes',
        description: 'Bocetos de baja fidelidad de las páginas principales: home, about, servicios y contacto.',
        status: 'done',
        dueDate: '2025-06-10',
        completedAt: '2025-06-09',
        files: [
          { id: 'f3', name: 'wireframes-v1.fig', size: '8.4 MB', uploadedAt: '2025-06-09', type: 'fig' },
        ],
        comments: makiComments,
      },
      {
        id: 'step-1-4',
        number: 4,
        name: 'Diseño visual (UI)',
        description: 'Aplicación del sistema de diseño sobre los wireframes. Incluye tipografía, colores, componentes y estados interactivos.',
        status: 'review',
        dueDate: '2025-06-30',
        files: [
          { id: 'f4', name: 'ui-design-v1.fig', size: '22.1 MB', uploadedAt: '2025-06-20', type: 'fig' },
          { id: 'f5', name: 'tokens-acme.pdf', size: '0.8 MB', uploadedAt: '2025-06-20', type: 'pdf' },
        ],
        comments: [
          {
            id: 'c5',
            authorName: 'Maki',
            authorInitials: 'MA',
            authorRole: 'owner',
            text: 'Subí el primer draft del diseño visual. El sistema de colores está basado en su identidad actual pero modernizado.',
            timestamp: '2025-06-20T16:00:00Z',
          },
        ],
      },
      {
        id: 'step-1-5',
        number: 5,
        name: 'Desarrollo frontend',
        description: 'Implementación del diseño en código. Stack: Next.js + Tailwind CSS.',
        status: 'pending',
        dueDate: '2025-07-10',
        files: [],
        comments: [],
      },
      {
        id: 'step-1-6',
        number: 6,
        name: 'QA y entrega final',
        description: 'Testing cross-browser, optimización de performance y entrega de assets finales.',
        status: 'pending',
        dueDate: '2025-07-15',
        files: [],
        comments: [],
      },
    ],
  },
  {
    id: 'proj-2',
    name: 'App móvil Bega',
    client: {
      id: 'cli-2',
      name: 'Sandra V.',
      company: 'Bega',
      email: 'sandra@bega.io',
      initials: 'SV',
    },
    status: 'active',
    progress: 30,
    dueDate: '2025-08-20',
    color: '#0F6E56',
    createdAt: '2025-05-20',
    steps: [
      {
        id: 'step-2-1',
        number: 1,
        name: 'Investigación UX',
        description: 'Análisis de la competencia, entrevistas con usuarios y definición de personas.',
        status: 'done',
        dueDate: '2025-06-05',
        completedAt: '2025-06-04',
        files: [
          { id: 'f6', name: 'ux-research.pdf', size: '4.5 MB', uploadedAt: '2025-06-04', type: 'pdf' },
        ],
        comments: [],
      },
      {
        id: 'step-2-2',
        number: 2,
        name: 'Flujos de usuario',
        description: 'Mapeo de los user flows principales: onboarding, core loop y configuración.',
        status: 'active',
        dueDate: '2025-06-25',
        files: [],
        comments: [
          {
            id: 'c6',
            authorName: 'Sandra V.',
            authorInitials: 'SV',
            authorRole: 'client',
            text: '¿El onboarding va a tener más de 3 pantallas? Nos preocupa que sea muy largo.',
            timestamp: '2025-06-15T10:00:00Z',
          },
          {
            id: 'c7',
            authorName: 'Maki',
            authorInitials: 'MA',
            authorRole: 'owner',
            text: 'Planeamos 4 pantallas máximo. Voy a mostrar el flujo esta semana para que puedan ver la propuesta.',
            timestamp: '2025-06-15T11:30:00Z',
          },
        ],
      },
      {
        id: 'step-2-3',
        number: 3,
        name: 'Wireframes móvil',
        description: 'Bocetos de las pantallas principales en formato mobile-first.',
        status: 'pending',
        dueDate: '2025-07-05',
        files: [],
        comments: [],
      },
      {
        id: 'step-2-4',
        number: 4,
        name: 'Diseño UI + sistema',
        description: 'Creación del design system y aplicación en las pantallas del app.',
        status: 'pending',
        dueDate: '2025-07-25',
        files: [],
        comments: [],
      },
      {
        id: 'step-2-5',
        number: 5,
        name: 'Prototipo interactivo',
        description: 'Prototipo navegable en Figma para testing con usuarios.',
        status: 'pending',
        dueDate: '2025-08-10',
        files: [],
        comments: [],
      },
    ],
  },
  {
    id: 'proj-3',
    name: 'Branding Roca Constructora',
    client: {
      id: 'cli-3',
      name: 'Pedro R.',
      company: 'Roca Constructora',
      email: 'pedro@rocaconstrucciones.com',
      initials: 'PR',
    },
    status: 'review',
    progress: 80,
    dueDate: '2025-07-01',
    color: '#854F0B',
    createdAt: '2025-04-10',
    steps: [
      {
        id: 'step-3-1',
        number: 1,
        name: 'Briefing de marca',
        description: 'Definición de valores, tono de comunicación y posicionamiento.',
        status: 'done',
        dueDate: '2025-04-20',
        completedAt: '2025-04-19',
        files: [
          { id: 'f7', name: 'brand-brief.pdf', size: '2.1 MB', uploadedAt: '2025-04-19', type: 'pdf' },
        ],
        comments: [],
      },
      {
        id: 'step-3-2',
        number: 2,
        name: 'Conceptos de logo',
        description: 'Presentación de 3 conceptos visuales con justificación de cada uno.',
        status: 'done',
        dueDate: '2025-05-05',
        completedAt: '2025-05-04',
        files: [
          { id: 'f8', name: 'logos-v1.pdf', size: '5.6 MB', uploadedAt: '2025-05-04', type: 'pdf' },
        ],
        comments: [],
      },
      {
        id: 'step-3-3',
        number: 3,
        name: 'Refinamiento del logo',
        description: 'Ajustes sobre el concepto elegido y definición de variantes (horizontal, ícono, negativo).',
        status: 'done',
        dueDate: '2025-05-20',
        completedAt: '2025-05-19',
        files: [
          { id: 'f9', name: 'logo-final.fig', size: '12.3 MB', uploadedAt: '2025-05-19', type: 'fig' },
        ],
        comments: [],
      },
      {
        id: 'step-3-4',
        number: 4,
        name: 'Sistema de identidad visual',
        description: 'Paleta de colores, tipografías, iconografía y guía de uso de la marca.',
        status: 'done',
        dueDate: '2025-06-05',
        completedAt: '2025-06-04',
        files: [
          { id: 'f10', name: 'brand-system.fig', size: '18.7 MB', uploadedAt: '2025-06-04', type: 'fig' },
          { id: 'f11', name: 'color-palette.pdf', size: '1.4 MB', uploadedAt: '2025-06-04', type: 'pdf' },
        ],
        comments: [],
      },
      {
        id: 'step-3-5',
        number: 5,
        name: 'Aplicaciones de marca',
        description: 'Diseño de piezas: tarjeta personal, membrete, carpeta institucional y cartelería.',
        status: 'review',
        dueDate: '2025-06-25',
        files: [
          { id: 'f12', name: 'aplicaciones-v1.pdf', size: '9.2 MB', uploadedAt: '2025-06-20', type: 'pdf' },
        ],
        comments: [
          {
            id: 'c8',
            authorName: 'Maki',
            authorInitials: 'MA',
            authorRole: 'owner',
            text: 'Pedro, adjunto las aplicaciones para tu revisión. La tarjeta personal tiene dos opciones para que elijas.',
            timestamp: '2025-06-20T14:00:00Z',
          },
        ],
      },
      {
        id: 'step-3-6',
        number: 6,
        name: 'Entrega de archivos',
        description: 'Pack final: vectores en AI/SVG, exports en PNG/JPG, brand guidelines en PDF.',
        status: 'pending',
        dueDate: '2025-07-01',
        files: [],
        comments: [],
      },
    ],
  },
];

export const getProjectById = (id: string): Project | undefined =>
  projects.find((p) => p.id === id);

export const getStepById = (projectId: string, stepId: string): Step | undefined =>
  getProjectById(projectId)?.steps.find((s) => s.id === stepId);

export const STATUS_LABELS: Record<StepStatus | ProjectStatus, string> = {
  pending: 'Pendiente',
  active: 'En progreso',
  review: 'En revisión',
  done: 'Completado',
  paused: 'Pausado',
};
