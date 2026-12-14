import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Mail,
  Phone,
  CreditCard,
  RefreshCw,
  Database,
  X,
} from 'lucide-react';
import type { Cliente, ClienteFormData } from './types/cliente';
import { clienteService, ApiError, IS_LOCAL_STORAGE_MODE } from './services/clienteService';
import { formatDateTime, getInitials } from './utils/formatters';
import { ClienteFormModal } from './components/ClienteFormModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Toast, type ToastMessage } from './components/Toast';

export default function App() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [debouncedBusca, setDebouncedBusca] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [deletingCliente, setDeletingCliente] = useState<Cliente | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedBusca(busca);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [busca]);

  const carregarClientes = useCallback(async (termo: string) => {
    setLoading(true);
    setError(null);
    try {
      const lista = await clienteService.listar(termo);
      setClientes(lista);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          'Não foi possível conectar à API Spring Boot (http://localhost:8080). Verifique se o backend está rodando.',
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void carregarClientes(debouncedBusca);
  }, [debouncedBusca, carregarClientes]);

  function handleOpenCreate() {
    setEditingCliente(null);
    setModalOpen(true);
  }

  function handleOpenEdit(cliente: Cliente) {
    setEditingCliente(cliente);
    setModalOpen(true);
  }

  async function handleSave(dados: ClienteFormData) {
    if (editingCliente) {
      await clienteService.atualizar(editingCliente.id, dados);
      showToast('success', 'Cliente atualizado com sucesso!');
    } else {
      await clienteService.criar(dados);
      showToast('success', 'Cliente cadastrado com sucesso!');
    }
    await carregarClientes(debouncedBusca);
  }

  async function handleConfirmDelete() {
    if (!deletingCliente) return;
    setDeleting(true);
    try {
      await clienteService.excluir(deletingCliente.id);
      showToast('success', `Cliente "${deletingCliente.nome}" excluído com sucesso.`);
      setDeletingCliente(null);
      await carregarClientes(debouncedBusca);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Erro ao excluir cliente.';
      showToast('error', msg);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">
            <div className="brand-badge">
              <Users size={20} />
            </div>
            <div>
              <h1>Cadastro de Clientes</h1>
              <p>Spring Boot 3 + React + H2</p>
            </div>
          </div>

          <div className="topbar-actions">
            <span
              className="pill-badge"
              title={
                IS_LOCAL_STORAGE_MODE
                  ? 'Armazenamento local no navegador (configure VITE_API_URL para usar a API Spring Boot)'
                  : 'Conectado à API Spring Boot + H2'
              }
            >
              <Database size={14} />
              {IS_LOCAL_STORAGE_MODE ? 'Local (Vercel)' : 'Spring Boot + H2'}
            </span>
            <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
              <UserPlus size={16} />
              Novo Cliente
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <section className="toolbar-card">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Buscar por nome, e-mail, CPF ou telefone..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label="Buscar clientes"
            />
            {busca && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setBusca('')}
                aria-label="Limpar busca"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="toolbar-right">
            <div className="counter-chip">
              <strong>{clientes.length}</strong>
              <span>{clientes.length === 1 ? 'cliente' : 'clientes'}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void carregarClientes(debouncedBusca)}
              disabled={loading}
              title="Atualizar lista"
            >
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
              Atualizar
            </button>
          </div>
        </section>

        {error && (
          <div className="error-banner" role="alert">
            <div>
              <strong>Falha ao carregar dados</strong>
              <p>{error}</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void carregarClientes(debouncedBusca)}
            >
              Tentar novamente
            </button>
          </div>
        )}

        <section className="table-card">
          {loading ? (
            <div className="empty-state">
              <div className="loader" />
              <p>Carregando clientes...</p>
            </div>
          ) : clientes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Users size={28} />
              </div>
              <h3>
                {debouncedBusca
                  ? 'Nenhum cliente encontrado para essa busca'
                  : 'Nenhum cliente cadastrado ainda'}
              </h3>
              <p>
                {debouncedBusca
                  ? 'Tente outro termo ou limpe o filtro de pesquisa.'
                  : 'Clique em "Novo Cliente" para adicionar o primeiro registro.'}
              </p>
              {debouncedBusca ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setBusca('')}
                >
                  Limpar busca
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
                  <UserPlus size={16} />
                  Cadastrar primeiro cliente
                </button>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="clientes-table">
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Contato</th>
                    <th>CPF</th>
                    <th>Cadastrado em</th>
                    <th className="actions-col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((cliente) => (
                    <tr key={cliente.id}>
                      <td>
                        <div className="client-cell">
                          <div className="avatar">{getInitials(cliente.nome)}</div>
                          <div>
                            <div className="client-name">{cliente.nome}</div>
                            <div className="client-id">ID #{cliente.id}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="contact-stack">
                          <span className="contact-item">
                            <Mail size={14} />
                            {cliente.email}
                          </span>
                          <span className="contact-item muted">
                            <Phone size={14} />
                            {cliente.telefone}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="cpf-badge">
                          <CreditCard size={13} />
                          {cliente.cpf}
                        </span>
                      </td>
                      <td className="date-cell">{formatDateTime(cliente.criadoEm)}</td>
                      <td className="actions-col">
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => handleOpenEdit(cliente)}
                            title="Editar cliente"
                            aria-label={`Editar ${cliente.nome}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() => setDeletingCliente(cliente)}
                            title="Excluir cliente"
                            aria-label={`Excluir ${cliente.nome}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <ClienteFormModal
        isOpen={modalOpen}
        cliente={editingCliente}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />

      <DeleteConfirmModal
        cliente={deletingCliente}
        deleting={deleting}
        onCancel={() => setDeletingCliente(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
