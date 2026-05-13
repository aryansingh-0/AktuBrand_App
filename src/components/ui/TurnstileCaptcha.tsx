import React, { useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface TurnstileCaptchaProps {
  siteKey: string;
  onVerify: (token: string) => void;
  onError?: (error: string) => void;
  visible?: boolean;
  noContainer?: boolean;
  size?: 'normal' | 'compact';
}

export default function TurnstileCaptcha({
  siteKey,
  onVerify,
  onError,
  visible = true,
  noContainer = false,
  size = 'normal',
}: TurnstileCaptchaProps) {
  const { colors } = useTheme();
  const [isLoaded, setIsLoaded] = useState(false);
  // Height is dynamic: 70px for normal widget, 420px if Cloudflare shows a challenge page
  const [webviewHeight, setWebviewHeight] = useState(70);
  const webviewRef = useRef<WebView>(null);

  // Available width inside modal/card padding
  const availableWidth = SCREEN_WIDTH - 80; // Account for modal padding
  const captchaBaseWidth = 300;
  const scale = availableWidth < captchaBaseWidth ? (availableWidth / captchaBaseWidth) : 1;
  const webviewWidth = availableWidth < captchaBaseWidth ? availableWidth : captchaBaseWidth;
  const scaledHeight = Math.ceil(webviewHeight * scale);

  // The HTML sends resize messages and completion callbacks via postMessage
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          html, body {
            background: transparent;
            width: 100%;
            height: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: hidden;
          }
          #captcha-container {
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 70px;
            transform: scale(${scale});
            transform-origin: center top;
          }
        </style>
      </head>
      <body>
        <div id="captcha-container">
          <div class="cf-turnstile"
               data-sitekey="${siteKey}"
               data-callback="onSuccess"
               data-error-callback="onCaptchaError"
               data-expired-callback="onCaptchaError"
               data-appearance="always"
               data-size="${size}"
               data-theme="auto">
          </div>
        </div>
        <script>
          function onSuccess(token) {
            window.ReactNativeWebView.postMessage(
              JSON.stringify({ type: 'success', token: token })
            );
          }
          function onCaptchaError(err) {
            window.ReactNativeWebView.postMessage(
              JSON.stringify({ type: 'error', message: 'Verification failed' })
            );
          }
          // Send height updates so the WebView container resizes itself
          function sendHeight() {
            var h = document.getElementById('captcha-container');
            if (h) {
              window.ReactNativeWebView.postMessage(
                JSON.stringify({ type: 'resize', height: h.scrollHeight || 70 })
              );
            }
          }
          // Fire on load and after small delay (Turnstile renders async)
          window.addEventListener('load', function() {
            sendHeight();
            setTimeout(sendHeight, 500);
            setTimeout(sendHeight, 1500);
          });
        </script>
      </body>
    </html>
  `;

  if (!visible) {
    // Render off-screen so the captcha still silently solves in the background
    return (
      <View style={styles.hidden}>
        <WebView
          ref={webviewRef}
          originWhitelist={['*']}
          source={{ html, baseUrl: 'https://aktubrand.app' }}
          onMessage={(event) => {
            try {
              const data = JSON.parse(event.nativeEvent.data);
              if (data.type === 'success') onVerify(data.token);
              else if (data.type === 'error' && onError) onError(data.message);
            } catch (e) {}
          }}
          scrollEnabled={false}
          bounces={false}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          androidLayerType="hardware"
        />
      </View>
    );
  }

  return (
    <View style={[!noContainer && styles.container, { height: scaledHeight + (noContainer ? 0 : 50) }]}>
      {!noContainer && <Text style={[styles.label, { color: colors.textMuted }]}>Security Verification</Text>}
      
      {/* Loading shimmer while WebView boots */}
      {!isLoaded && (
        <View style={styles.loader}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      )}

      <WebView
        ref={webviewRef}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://aktubrand.app' }}
        style={[
          styles.webview, 
          { 
            height: scaledHeight, 
            width: webviewWidth,
            opacity: isLoaded ? 1 : 0 
          }
        ]}
        onLoadEnd={() => setIsLoaded(true)}
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'success') {
              onVerify(data.token);
            } else if (data.type === 'error' && onError) {
              onError(data.message);
            } else if (data.type === 'resize' && data.height) {
              setWebviewHeight(Math.max(70, data.height));
            }
          } catch (e) {}
        }}
        scrollEnabled={false}
        bounces={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        androidLayerType="software"
        backgroundColor="transparent"
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 12,
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    paddingTop: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    pointerEvents: 'none',
  },
  webview: {
    width: '100%',
    backgroundColor: 'transparent',
  },
  loader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
