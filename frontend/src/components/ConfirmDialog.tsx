import Modal from './Modal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  loading?: boolean;
}

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, loading }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} width={420}>
      <p style={{ color: '#475569', marginBottom: 24, lineHeight: 1.6 }}>{message}</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        <button onClick={onClose} className="btn-secondary" disabled={loading}>
          Annuler
        </button>
        <button onClick={onConfirm} className="btn-danger" disabled={loading}>
          {loading ? 'Suppression...' : 'Supprimer'}
        </button>
      </div>
    </Modal>
  );
}
