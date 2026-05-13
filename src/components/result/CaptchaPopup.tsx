import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TurnstileCaptcha from '../ui/TurnstileCaptcha';
import { useTheme } from '../../context/ThemeContext';

interface CaptchaPopupProps {
  visible: boolean;
  onClose: () => void;
  onVerify: (token: string) => void;
  onError: () => void;
  siteKey: string;
}

const { width } = Dimensions.get('window');

export default function CaptchaPopup({ visible, onClose, onVerify, onError, siteKey }: CaptchaPopupProps) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.surface }]}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>Verification Required</Text>
              <Text style={[styles.subtitle, { color: colors.text + '99' }]}>
                Please complete the captcha to continue
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.captchaContainer}>
            {visible ? (
              <TurnstileCaptcha
                siteKey={siteKey}
                onVerify={onVerify}
                onError={onError}
              />
            ) : null}
          </View>

          <Text style={[styles.footerText, { color: colors.text + '66' }]}>
            This helps us keep the service fast and secure.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: Math.min(width - 40, 400),
    borderRadius: 24,
    padding: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
  },
  closeButton: {
    padding: 4,
  },
  captchaContainer: {
    width: '100%',
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  footerText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 16,
    fontStyle: 'italic',
  },
});
