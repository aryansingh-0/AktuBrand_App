import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import TurnstileCaptcha from './TurnstileCaptcha';
import { useTheme } from '../../context/ThemeContext';

interface CaptchaModalProps {
  visible: boolean;
  siteKey: string;
  onVerify: (token: string) => void;
  onError: () => void;
  title?: string;
  subtitle?: string;
}

export default function CaptchaModal({
  visible,
  siteKey,
  onVerify,
  onError,
  title = "Secure Verification",
  subtitle = "Verifying your connection..."
}: CaptchaModalProps) {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.glassCard, { backgroundColor: colors.surface + 'CC' }]}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {subtitle}
          </Text>
          
          <View style={styles.captchaWrapper}>
            <TurnstileCaptcha
              siteKey={siteKey}
              visible={visible}
              onVerify={onVerify}
              onError={onError}
            />
          </View>
          
          <Text style={styles.footerText}>Powered by Cloudflare Turnstile</Text>
        </View>
      </View>
    </Modal>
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
