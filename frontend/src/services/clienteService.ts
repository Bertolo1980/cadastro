import type { ApiErrorResponse, Cliente, ClienteFormData } from '../types/cliente';

const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api/clientes`
  : '/api/clientes';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    if (isJson) {
      const errorData = (await response.json()) as ApiErrorResponse;
      throw new ApiError(
        errorData.message || 'Erro ao processar requisição.',
        response.status,
        errorData.fieldErrors,
      );
    }
    throw new ApiError(
      `Erro na comunicação com o servidor (HTTP ${response.status}).`,
      response.status,
    );
  }

  if (!isJson) {
    throw new ApiError(
      'A API Spring Boot não respondeu em JSON. Configure a variável VITE_API_URL na Vercel apontando para o seu backend.',
      response.status,
    );
  }

  return (await response.json()) as T;
}

export const clienteService = {
  async listar(busca?: string): Promise<Cliente[]> {
    const url = busca?.trim()
      ? `${API_BASE}?busca=${encodeURIComponent(busca.trim())}`
      : API_BASE;
    const response = await fetch(url);
    return handleResponse<Cliente[]>(response);
  },

  async criar(dados: ClienteFormData): Promise<Cliente> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    return handleResponse<Cliente>(response);
  },

  async atualizar(id: number, dados: ClienteFormData): Promise<Cliente> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    return handleResponse<Cliente>(response);
  },

  async excluir(id: number): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(response);
  },
};
