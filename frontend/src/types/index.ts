export interface Usuario {
  id: string;
  nome_completo: string;
  email: string;
  funcao: 'admin' | 'client';
  empresa?: string;
  segmento_negocio?: string;
  criado_em: string;
  atualizado_em: string;
}

export interface Contato {
  id: string;
  cliente_id: string;
  nome: string;
  email: string;
  telefone: string;
  criado_em: string;
  cliente_nome?: string;
  empresa?: string;
}

export interface PesquisaNPS {
  id: string;
  contato_id: string;
  cliente_id: string;
  pontuacao: number;
  feedback?: string;
  regiao?: string;
  estado?: string;
  analisado_por: string;
  analisado_em: string;
  criado_em: string;
  contato_nome?: string;
  contato_email?: string;
  cliente_nome?: string;
  empresa?: string;
}

export interface NPSMetrics {
  nps_score: number;
  total_respostas: number;
  promotores: number;
  neutros: number;
  detratores: number;
  percentual_promotores: number;
  percentual_neutros: number;
  percentual_detratores: number;
  classificacao: string;
}

export interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  login: (email: string, senha: string) => Promise<void>;
  registrar: (dados: RegistrarDados) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isClient: boolean;
}

export interface RegistrarDados {
  nome_completo: string;
  email: string;
  senha: string;
  funcao: 'client';
  empresa?: string;
  segmento_negocio?: string;
}
