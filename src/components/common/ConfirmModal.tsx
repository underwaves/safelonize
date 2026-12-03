import React, { useId } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'ยืนยัน',
  cancelLabel = 'ยกเลิก',
  isDanger = false,
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  const titleId = useId();
  const descId = useId();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      titleId={titleId}
      descriptionId={descId}
      maxWidthClass="max-w-md"
      closeLabel="ปิดหน้าต่างยืนยัน"
    >
      <div className="pr-10">
        <h3 id={titleId} className="font-heading font-extrabold text-xl text-pastel-text-main">
          {title}
        </h3>
        <p id={descId} className="mt-2 font-body text-sm text-pastel-text-muted leading-relaxed">
          {message}
        </p>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" size="md" onClick={onCancel} disabled={isLoading}>
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant={isDanger ? 'pink-accent' : 'pink'}
          size="md"
          isLoading={isLoading}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};
