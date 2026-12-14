import type { ApiErrorResponse, Cliente, ClienteFormData } from '../types/cliente';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

const API_BASE = configuredApiUrl
  ? `${configuredApiUrl.replace(/\/$/, '')}/api/clientes`
  : '/api/clientes';

export const IS_LOCAL_STORAGE_MODE = import.meta.env.PROD && !configuredApiUrl;

const STORAGE_KEY = 'cadastro_clientes_v1';

const SEED_CLIENTES: Cliente[] = [
  {
    id: 4,
    nome: 'Diego Almeida Costa',
    email: 'diego.costa@email.com',
    telefone: '(41) 99123-7788',
    cpf: '456.789.012-34',
    criadoEm: '2026-01-10T10:30:00',
    atualizadoEm: '2026-01-10T10:30:00',
  },
  {
    id: 3,
    nome: 'Camila Ferreira Santos',
    email: 'camila.santos@email.com',
    telefone: '(31) 97654-1122',
    cpf: '345.678.901-23',
    criadoEm: '2026-01-09T15:20:00',
    atualizadoEm: '2026-01-09T15:20:00',
  },
  {
    id: 2,
    nome: 'Bruno Henrique Oliveira',
    email: 'bruno.oliveira@email.com',
    telefone: '(21) 99812-3344',
    cpf: '234.567.890-12',
    criadoEm: '2026-01-08T11:15:00',
    atualizadoEm: '2026-01-08T11:15:00',
  },
  {
    id: 1,
    nome: 'Ana Carolina Silva',
    email: 'ana.silva@email.com',
    telefone: '(11) 98765-4321',
    cpf: '123.456.789-01',
    criadoEm: '2026-01-07T09:00:00',
    atualizadoEm: '2026-01-07T09:00:00',
  },
];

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

function normalizeCpf(cpf: string): string {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length !== 11) {
    throw new ApiError('CPF deve conter exatamente 11 dígitos.', 400, {
      cpf: 'Informe um CPF válido com 11 dígitos.',
    });
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

function normalizeTelefone(telefone: string): string {
  const digits = telefone.replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return telefone.trim();
}

function loadLocalClientes(): Cliente[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CLIENTES));
    return [...SEED_CLIENTES];
  }
  try {
    const parsed = JSON.parse(raw) as Cliente[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // fallback to seed if localStorage is corrupted
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CLIENTES));
  return [...SEED_CLIENTES];
}

function saveLocalClientes(clientes: Cliente[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clientes));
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
    if (IS_LOCAL_STORAGE_MODE) {
      const lista = loadLocalClientes().sort((a, b) => b.id - a.id);
      const termo = busca?.trim().toLowerCase();
      if (!termo) return lista;
      return lista.filter(
        (c) =>
          c.nome.toLowerCase().includes(termo) ||
          c.email.toLowerCase().includes(termo) ||
          c.cpf.toLowerCase().includes(termo) ||
          c.telefone.toLowerCase().includes(termo),
      );
    }

    const url = busca?.trim()
      ? `${API_BASE}?busca=${encodeURIComponent(busca.trim())}`
      : API_BASE;
    const response = await fetch(url);
    return handleResponse<Cliente[]>(response);
  },

  async criar(dados: ClienteFormData): Promise<Cliente> {
    if (IS_LOCAL_STORAGE_MODE) {
      const lista = loadLocalClientes();
      const nome = dados.nome.trim();
      const email = dados.email.trim().toLowerCase();
      const telefone = normalizeTelefone(dados.telefone);
      const cpf = normalizeCpf(dados.cpf);

      if (lista.some((c) => c.email.toLowerCase() === email)) {
        throw new ApiError('Já existe um cliente cadastrado com este e-mail.', 409);
      }
      if (lista.some((c) => c.cpf === cpf)) {
        throw new ApiError('Já existe um cliente cadastrado com este CPF.', 409);
      }

      const now = new Date().toISOString();
      const nextId = lista.reduce((max, c) => Math.max(max, c.id), 0) + 1;
      const novo: Cliente = {
        id: nextId,
        nome,
        email,
        telefone,
        cpf,
        criadoEm: now,
        atualizadoEm: now,
      };
      saveLocalClientes([novo, ...lista]);
      return novo;
    }

    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    return handleResponse<Cliente>(response);
  },

  async atualizar(id: number, dados: ClienteFormData): Promise<Cliente> {
    if (IS_LOCAL_STORAGE_MODE) {
      const lista = loadLocalClientes();
      const index = lista.findIndex((c) => c.id === id);
      if (index === -1) {
        throw new ApiError(`Cliente não encontrado com o ID: ${id}`, 404);
      }

      const nome = dados.nome.trim();
      const email = dados.email.trim().toLowerCase();
      const telefone = normalizeTelefone(dados.telefone);
      const cpf = normalizeCpf(dados.cpf);

      if (lista.some((c) => c.id !== id && c.email.toLowerCase() === email)) {
        throw new ApiError('Já existe outro cliente cadastrado com este e-mail.', 409);
      }
      if (lista.some((c) => c.id !== id && c.cpf === cpf)) {
        throw new ApiError('Já existe outro cliente cadastrado com este CPF.', 409);
      }

      const atualizado: Cliente = {
        ...lista[index],
        nome,
        email,
        telefone,
        cpf,
        atualizadoEm: new Date().toISOString(),
      };
      const novaLista = [...lista];
      novaLista[index] = atualizado;
      saveLocalClientes(novaLista);
      return atualizado;
    }

    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    return handleResponse<Cliente>(response);
  },

  async excluir(id: number): Promise<void> {
    if (IS_LOCAL_STORAGE_MODE) {
      const lista = loadLocalClientes();
      const novaLista = lista.filter((c) => c.id !== id);
      if (novaLista.length === lista.length) {
        throw new ApiError(`Cliente não encontrado com o ID: ${id}`, 404);
      }
      saveLocalClientes(novaLista);
      return;
    }

    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(response);
  },
};
