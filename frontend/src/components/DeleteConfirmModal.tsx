import { AlertTriangle, X } from 'lucide-react';
import type { Cliente } from '../types/cliente';

interface DeleteConfirmModalProps {
  cliente: Cliente | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  cliente,
  deleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!cliente) return null;

  return (
    <div className="modal-backdrop" onClick={() => !deleting && onCancel()}>
      <div
        className="modal-card modal-card-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon modal-icon-danger">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h2 id="delete-modal-title">Excluir cliente</h2>
              <p className="modal-subtitle">Esta ação não pode ser desfeita.</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Fechar confirmação"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p className="delete-message">
            Tem certeza que deseja excluir <strong>{cliente.nome}</strong> ({cliente.cpf})?
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? 'Excluindo...' : 'Sim, excluir'}
          </button>
        </div>
      </div>
    </div>
  );
}
