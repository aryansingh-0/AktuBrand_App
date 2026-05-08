import React, { useState } from 'react';
import { View, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

interface TurnstileCaptchaProps {
  siteKey: string;
  onVerify: (token: string) => void;
  onError?: (error: string) => void;
  visible?: boolean;
}

export default function TurnstileCaptcha({ siteKey, onVerify, onError, visible = true }: TurnstileCaptchaProps) {
  const [height, setHeight] = useState(70);

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
        <style>
          body { 
            display: flex; 
            justify-content: center; 
            align-items: center; 
            min-height: 100vh; 
            margin: 0; 
            background: transparent; 
          }
          #captcha-container { 
            width: 100%; 
            display: flex; 
            justify-content: center; 
            transition: opacity 0.5s ease;
          }
        </style>
      </head>
      <body>
    <div id="captcha-container">
      <div class="cf-turnstile" 
           data-sitekey="${siteKey}" 
           data-callback="onSuccess" 
           data-error-callback="onError"
           data-appearance="always"
           data-theme="auto"></div>
    </div>
    <script>
      function onSuccess(token) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'success', token: token }));
      }
      function onError() {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', message: 'Verification failed' }));
      }
    </script>
      </body>
    </html>
  `;

  return (
    <View style={[styles.container, !visible ? styles.hidden : { height }]}>
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://aktubrand.app' }}
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'success') onVerify(data.token);
            else if (data.type === 'error' && onError) onError(data.message);
          } catch (e) {
            console.error('Turnstile Error', e);
          }
        }}
        style={styles.webview}
        scrollEnabled={false}
        bounces={false}
        transparent={true}
        androidLayerType="hardware"
        onNavigationStateChange={(navState) => {
          // If the internal URL changes (e.g. challenge popped up), expand the view
          if (navState.url.includes('checkpoint')) {
            setHeight(400); // Expand to show challenge
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 10,
    overflow: 'hidden',
    borderRadius: 16,
  },
  hidden: {
    height: 0.1, 
    width: 0.1,
    opacity: 0,
    position: 'absolute',
  },
  webview: {
    backgroundColor: 'transparent',
  },
});
