import React from 'react';
import Modal from './Modal';
import Button from './Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onCancel?: () => void; // Added for compatibility
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmText?: string; // Added for compatibility
  cancelText?: string; // Added for compatibility
  variant?: 'danger' | 'primary';
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  onCancel,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmText,
  cancelText,
  variant = 'primary'
}) => {
  const handleCancel = onCancel || onClose;
  const displayConfirm = confirmText || confirmLabel;
  const displayCancel = cancelText || cancelLabel;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="space-y-6">
        <p className="text-muted-foreground">{message}</p>
        <div className="flex gap-3 justify-end">
          <Button
            onClick={handleCancel}
            variant="outline"
          >
            {displayCancel}
          </Button>
          <Button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            variant={variant}
          >
            {displayConfirm}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
