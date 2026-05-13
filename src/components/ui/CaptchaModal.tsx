import { View, Text, StyleSheet, Dimensions, Modal } from 'react-native';
import { BlurView } from 'expo-blur';
import TurnstileCaptcha from './TurnstileCaptcha';
import { useTheme } from '../../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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
  const { colors, theme } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onError}
    >
      <View style={styles.overlay}>
        <BlurView 
          intensity={theme === 'dark' ? 30 : 60} 
          tint={theme === 'dark' ? 'dark' : 'light'} 
          style={StyleSheet.absoluteFill} 
        />
        
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {subtitle}
          </Text>
          
          <View style={styles.captchaWrapper}>
            <TurnstileCaptcha
              siteKey={siteKey}
              visible={true}
              noContainer={true}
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
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 320, // More focused width for mobile
    borderRadius: 32,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 15,
  },
  title: {
    fontSize: 16, // Slightly smaller title
    fontWeight: '900',
    marginBottom: 6,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 12, // Reduced margin to bring captcha up
    lineHeight: 16,
    opacity: 0.7,
  },
  captchaWrapper: {
    width: '100%',
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    marginTop: 20,
    fontSize: 9,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: 'bold',
  },
});
