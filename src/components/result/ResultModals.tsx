import { StyleSheet } from 'react-native';
import EliteModal from '../ui/EliteModal';

interface ResultModalsProps {
  modalConfig: {
    visible: boolean;
    title: string;
    message: string;
    type: 'warning' | 'info';
    onConfirm?: () => void;
  };
  onCloseModal: () => void;
}

export default function ResultModals({
  modalConfig,
  onCloseModal,
}: ResultModalsProps) {

  return (
    <>
      <EliteModal
        visible={modalConfig.visible}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm}
        onClose={onCloseModal}
        confirmText={modalConfig.type === 'warning' ? 'DELETE' : 'PROCEED'}
        cancelText="CANCEL"
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  glassCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  captchaWrapper: {
    width: '100%',
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    marginTop: 16,
    fontSize: 11,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
