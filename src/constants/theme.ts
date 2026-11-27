export const COLORS = {
  // Fundo com calor
  background: '#FDFBF7',
  card: '#FFFFFF',

  // Amarelo suave / Pastel amanteigado
  yellowCard: '#FEF3C7',
  yellowCardLight: '#FFFBEB',

  // Azul pastel
  blueCard: '#E0F2FE',
  blueCardDark: '#0284C7',

  // Botões principais (estilo pílula)
  pillDark: '#18181B',
  pillText: '#FFFFFF',

  // Tipografia e Bordas
  textMain: '#09090B',
  textMuted: '#71717A',
  borderSoft: '#EBE5D8',

  // Tags Interativas Padrão
  chipDefaultBg: '#FFFFFF',
  chipDefaultBorder: '#EBE5D8',
  chipDefaultText: '#27272A',
  chipActiveBg: '#18181B',
  chipActiveBorder: '#18181B',
  chipActiveText: '#FFFFFF',

  // Estilo Verde das Condições Mentais (o que pediste!)
  mentalDefaultBg: '#F0FDF4',      // Verde bem clarinho
  mentalDefaultBorder: '#BBF7D0',  // Borda verde suave
  mentalDefaultText: '#166534',    // Texto verde escuro legível
  mentalActiveBg: '#15803D',       // Verde mais escuro e sólido ao clicar
  mentalActiveBorder: '#15803D',
  mentalActiveText: '#FFFFFF',

  // Alerta / Emergência
  dangerBg: '#FEE2E2',
  dangerText: '#DC2626',
};

export const CONDICOES_MENTAIS = [
  'Não tenho condições (apenas apoio)',
  'Ansiedade',
  'Depressão',
  'TDAH',
  'Autismo',
  'Borderline',
  'Bipolaridade',
  'Stress Pós-Traumático (TEPT)',
  'Insônia / Exaustão Crônica',
  'Outro',
];

export const AVATARES_PREDEFINIDOS = [
  { id: '1', emoji: '🌱', label: 'Calmo' },
  { id: '2', emoji: '⚡', label: 'Elétrico' },
  { id: '3', emoji: '☁️', label: 'Sensível' },
  { id: '4', emoji: '🧸', label: 'Acolhedor' },
  { id: '5', emoji: '🦊', label: 'Observador' },
  { id: '6', emoji: '🌊', label: 'Profundo' },
];

export const HUMORES_CATEGORIZADOS = [
  {
    categoria: 'Energia & Bem-estar',
    itens: ['Alegria', 'Calma', 'Entusiasmo', 'Gratidão', 'Esperança', 'Amor'],
  },
  {
    categoria: 'Tensão & Sobrecarga',
    itens: ['Ansiedade', 'Stress', 'Irritação', 'Raiva', 'Medo', 'Frustração'],
  },
  {
    categoria: 'Desaceleração & Quebra',
    itens: ['Cansaço', 'Tristeza', 'Desânimo', 'Solidão', 'Culpa', 'Insegurança'],
  },
  {
    categoria: 'Estados Neutros & Difusos',
    itens: ['Suave', 'Indiferente', 'Apático', 'Confuso', 'Tédio', 'Sem definição'],
  },
];

// Array plano com todos os 24 humores para validações e compatibilidade
export const TODOS_OS_HUMORES = HUMORES_CATEGORIZADOS.flatMap((c) => c.itens);

export const ACEITACOES_HOJE = [
  'Muito bate-papo',
  'Sem papo',
  'Carinho',
  'Distância por um tempo',
  'Presença silenciosa',
];