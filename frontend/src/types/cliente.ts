export interface Cliente {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ClienteFormData {
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}
