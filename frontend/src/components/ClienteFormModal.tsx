import { useEffect, useState, type FormEvent } from 'react';
import { X, UserPlus, Save } from 'lucide-react';
import type { Cliente, ClienteFormData } from '../types/cliente';
import { formatCpfInput, formatTelefoneInput } from '../utils/formatters';
import { ApiError } from '../services/clienteService';

interface ClienteFormModalProps {
  isOpen: boolean;
  cliente: Cliente | null;
  onClose: () => void;
  onSubmit: (dados: ClienteFormData) => Promise<void>;
}

const emptyForm: ClienteFormData = {
  nome: '',
  email: '',
  telefone: '',
  cpf: '',
};

export function ClienteFormModal({
  isOpen,
  cliente,
  onClose,
  onSubmit,
}: ClienteFormModalProps) {
  const [form, setForm] = useState<ClienteFormData>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(
        cliente
          ? {
              nome: cliente.nome,
              email: cliente.email,
              telefone: cliente.telefone,
              cpf: cliente.cpf,
            }
          : emptyForm,
      );
      setErrors({});
      setGeneralError(null);
    }
  }, [isOpen, cliente]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  function validateClientSide(): Record<string, string> {
    const nextErrors: Record<string, string> = {};
    if (form.nome.trim().length < 2) {
      nextErrors.nome = 'Informe o nome completo (mínimo 2 caracteres).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Informe um endereço de e-mail válido.';
    }
    const phoneDigits = form.telefone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      nextErrors.telefone = 'Informe um telefone com DDD (10 ou 11 dígitos).';
    }
    const cpfDigits = form.cpf.replace(/\D/g, '');
    if (cpfDigits.length !== 11) {
      nextErrors.cpf = 'Informe um CPF completo com 11 dígitos.';
    }
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setGeneralError(null);

    const validationErrors = validateClientSide();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit({
        nome: form.nome.trim(),
        email: form.email.trim(),
        telefone: form.telefone.trim(),
        cpf: form.cpf.trim(),
      });
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setGeneralError(error.message);
        if (error.fieldErrors) {
          setErrors(error.fieldErrors);
        }
      } else {
        setGeneralError('Não foi possível salvar o cliente. Verifique se o backend está em execução.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const isEditing = Boolean(cliente);

  return (
    <div className="modal-backdrop" onClick={() => !submitting && onClose()}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon">
              {isEditing ? <Save size={18} /> : <UserPlus size={18} />}
            </div>
            <div>
              <h2 id="modal-title">{isEditing ? 'Editar Cliente' : 'Novo Cliente'}</h2>
              <p className="modal-subtitle">
                {isEditing
                  ? 'Atualize os dados cadastrais do cliente.'
                  : 'Preencha os campos para cadastrar um novo cliente.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Fechar modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {generalError && (
              <div className="alert-error" role="alert">
                {generalError}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="nome">Nome completo</label>
              <input
                id="nome"
                type="text"
                placeholder="Ex.: Maria Clara Souza"
                value={form.nome}
                onChange={(e) => {
                  setForm({ ...form, nome: e.target.value });
                  if (errors.nome) setErrors({ ...errors, nome: '' });
                }}
                className={errors.nome ? 'input-error' : ''}
                autoFocus
              />
              {errors.nome && <span className="field-error">{errors.nome}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                placeholder="Ex.: maria@email.com"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                className={errors.email ? 'input-error' : ''}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="telefone">Telefone</label>
                <input
                  id="telefone"
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={form.telefone}
                  onChange={(e) => {
                    setForm({ ...form, telefone: formatTelefoneInput(e.target.value) });
                    if (errors.telefone) setErrors({ ...errors, telefone: '' });
                  }}
                  className={errors.telefone ? 'input-error' : ''}
                />
                {errors.telefone && <span className="field-error">{errors.telefone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="cpf">CPF</label>
                <input
                  id="cpf"
                  type="text"
                  placeholder="000.000.000-00"
                  value={form.cpf}
                  onChange={(e) => {
                    setForm({ ...form, cpf: formatCpfInput(e.target.value) });
                    if (errors.cpf) setErrors({ ...errors, cpf: '' });
                  }}
                  className={errors.cpf ? 'input-error' : ''}
                />
                {errors.cpf && <span className="field-error">{errors.cpf}</span>}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Salvando...'
                : isEditing
                  ? 'Salvar alterações'
                  : 'Cadastrar cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
