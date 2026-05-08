import React from 'react';
import CustomResultPrompt from '../ui/CustomResultPrompt';
import EliteModal from '../ui/EliteModal';

interface ModalState {
  visible: boolean;
  title: string;
  message: string;
  type: 'error' | 'success' | 'warning' | 'info';
}

interface ResultOverlaysProps {
  showPrompt: boolean;
  rollNo: string;
  modalConfig: ModalState;
  onPromptCancel: () => void;
  onPromptViewCached: () => void;
  onPromptFetchNew: () => void;
  onModalConfirm: () => void;
  onModalClose: () => void;
}

export default function ResultOverlays({
  showPrompt,
  rollNo,
  modalConfig,
  onPromptCancel,
  onPromptViewCached,
  onPromptFetchNew,
  onModalConfirm,
  onModalClose
}: ResultOverlaysProps) {
  return (
    <>
      <CustomResultPrompt
        visible={showPrompt}
        rollNo={rollNo}
        onCancel={onPromptCancel}
        onViewCached={onPromptViewCached}
        onFetchNew={onPromptFetchNew}
      />

      <EliteModal
        visible={modalConfig.visible}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={onModalConfirm}
        onClose={onModalClose}
        confirmText="Acknowledged"
      />
    </>
  );
}
