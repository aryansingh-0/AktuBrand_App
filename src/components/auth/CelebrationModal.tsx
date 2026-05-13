import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface CelebrationModalProps {
  visible: boolean;
  email: string;
  scaleAnim: Animated.Value;
  opacityAnim: Animated.Value;
  onDismiss: (email: string) => void;
}

export default function CelebrationModal({
  visible,
  email,
  scaleAnim,
  opacityAnim,
  onDismiss,
}: CelebrationModalProps) {
  const { colors, theme } = useTheme();
  const isDark = theme === 'dark';

  // All derived colors from theme tokens — no hardcoded hex
  const overlayBg = isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.3)';
  const cardBg = [colors.surface, colors.background] as [string, string];
  const cardBorder = colors.border;
  const iconRingBg = `${colors.primary}18`;
  const iconRingBorder = `${colors.primary}40`;
  const dividerBg = colors.border;
  const disclaimerBg = `${colors.primary}0a`;
  const disclaimerBdr = `${colors.primary}22`;
  const footerColor = `${colors.textMuted}55`;

  return (
    <Modal 
      visible={visible} 
      transparent 
      animationType="none" 
      statusBarTranslucent
      onRequestClose={() => onDismiss(email)}
    >
      <View style={{ flex: 1 }}>
        {/* Frosted backdrop */}
        <BlurView intensity={100} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: overlayBg }]} />

        <View style={styles.centered}>
          <Animated.View style={[styles.animatedWrap, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>

            {/* Outer border wrapper — keeps border visible on all 4 sides */}
            <View style={[styles.cardBorder, { borderColor: cardBorder }]}>

              {/* Inner card with gradient + overflow clipping */}
              <LinearGradient colors={cardBg} style={styles.card}>

                {/* ✖️ Close button */}
                <TouchableOpacity 
                  onPress={() => onDismiss(email)}
                  style={styles.closeBtn}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={22} color={colors.textMuted} />
                </TouchableOpacity>

                {/* Top accent stripe */}
                <LinearGradient
                  colors={[colors.primary, `${colors.primary}99`]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.accentBar}
                />

                <View style={styles.body}>

                  {/* Icon ring */}
                  <LinearGradient
                    colors={[iconRingBg, `${colors.primary}08`]}
                    style={[styles.iconRing, { borderColor: iconRingBorder }]}
                  >
                    <Text style={styles.emoji}>🎉</Text>
                  </LinearGradient>

                  {/* Title */}
                  <Text style={[styles.heading, { color: colors.text }]}>You're In!</Text>
                  <Text style={[styles.badge, { color: colors.primary }]}>ACCOUNT VERIFIED</Text>

                  {/* Divider */}
                  <View style={[styles.divider, { backgroundColor: dividerBg }]} />

                  {/* Welcome text */}
                  <Text style={[styles.welcome, { color: colors.textMuted }]}>
                    Welcome to{' '}
                    <Text style={{ color: colors.primary, fontWeight: '800' }}>AKTU Brand</Text>
                    {' ! '}Your account is active. Access exam results and academic records instantly.
                  </Text>


                  {/* CTA button */}
                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={styles.btnWrap}
                    onPress={() => onDismiss(email)}
                  >
                    <LinearGradient
                      colors={[colors.primary, `${colors.primary}`]}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={styles.btn}
                    >
                      <Ionicons name="log-in-outline" size={18} color={colors.background} style={{ marginRight: 8 }} />
                      <Text style={[styles.btnText, { color: colors.background }]}>CONTINUE TO LOGIN</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  {/* Footer */}
                  <Text style={[styles.footer, { color: footerColor }]}>
                    Built by Digital Builder · Not affiliated with AKTU
                  </Text>

                </View>
              </LinearGradient>
            </View>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  animatedWrap: {
    width: '100%',
    maxWidth: 400,
  },
  cardBorder: {
    borderRadius: 32,
    borderWidth: 1,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 28,
    // No overflow here — lets border render fully on all 4 sides
  },
  card: {
    borderRadius: 31, // 1px less than wrapper so it sits inside the border
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 50,
    padding: 8,
  },
  accentBar: {
    height: 4,
    width: '100%',
  },
  body: {
    padding: 28,
    alignItems: 'center',
  },
  iconRing: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emoji: {
    fontSize: 38,
  },
  heading: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  badge: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 4,
    marginBottom: 20,
  },
  divider: {
    width: '100%',
    height: 1,
    marginBottom: 18,
    borderRadius: 1,
  },
  welcome: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 16,
  },
  disclaimer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 22,
  },
  disclaimerIcon: {
    marginRight: 8,
    marginTop: 1,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
  },
  btnWrap: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  btnText: {
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 2,
  },
  footer: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
});