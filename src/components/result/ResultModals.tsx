import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import TurnstileCaptcha from '../ui/TurnstileCaptcha';
import EliteModal from '../ui/EliteModal';
import { useTheme } from '../../context/ThemeContext';

interface ResultModalsProps {
  showCaptcha: boolean;
  loading: boolean;
  isFromCache: boolean;
  SITE_KEY: string;
  onVerify: (token: string) => void;
  onCaptchaError: () => void;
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
  showCaptcha,
  loading,
  isFromCache,
  SITE_KEY,
  onVerify,
  onCaptchaError,
  modalConfig,
  onCloseModal,
}: ResultModalsProps) {
  const { colors, theme } = useTheme();

  return (
    <>
      <Modal visible={showCaptcha} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.glassCard, { backgroundColor: colors.surface + 'CC' }]}>
            <Text style={[styles.title, { color: colors.text }]}>Secure Verification</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Verifying your connection to the AKTU portal...
            </Text>
            
            <View style={styles.captchaWrapper}>
              <TurnstileCaptcha
                siteKey={SITE_KEY}
                visible={showCaptcha}
                onVerify={onVerify}
                onError={onCaptchaError}
              />
            </View>
            
            <Text style={styles.footerText}>Powered by Cloudflare Turnstile</Text>
          </View>
        </View>
      </Modal>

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
