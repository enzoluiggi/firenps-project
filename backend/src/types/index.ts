export interface Perfil {
  id: string;
  nome_completo: string;
  email: string;
  senha: string;
  funcao: 'admin' | 'client';
  empresa?: string;
  segmento_negocio?: string;
  criado_em: Date;
  atualizado_em: Date;
}

export interface Contato {
  id: string;
  cliente_id: string;
  nome: string;
  email: string;
  telefone: string;
  criado_em: Date;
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
  analisado_em: Date;
  criado_em: Date;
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

export interface JWTPayload {
  userId: string;
  email: string;
  funcao: 'admin' | 'client';
}
