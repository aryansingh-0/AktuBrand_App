import React from 'react';
import { Platform, ScrollView } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

interface ResultWebViewProps {
  htmlContent: string;
  injectedJS: string;
  onMessage: (event: WebViewMessageEvent) => void;
  webViewRef: React.RefObject<WebView | null>;
}

import { useTheme } from '../../context/ThemeContext';

export default function ResultWebView({ htmlContent, injectedJS, onMessage, webViewRef }: ResultWebViewProps) {
  const { theme, colors } = useTheme();

  if (Platform.OS === 'web') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
        <style dangerouslySetInnerHTML={{ __html: `
          .result-content-container * {
            color: ${colors.text} !important;
            border-color: ${colors.border} !important;
          }
          .result-content-container table {
            width: 100% !important;
            border-collapse: collapse;
          }
          .result-content-container .headerclass {
            background-color: ${colors.surface} !important;
            color: ${colors.text} !important;
          }
        `}} />
        <div 
          className="result-content-container" 
          style={{ padding: 16 }} 
          dangerouslySetInnerHTML={{ __html: htmlContent }} 
        />
      </ScrollView>
    );
  }

  return (
    <WebView
      ref={webViewRef}
      originWhitelist={['*']}
      source={{ html: htmlContent }}
      style={{ flex: 1, backgroundColor: colors.background }}
      injectedJavaScript={injectedJS}
      onMessage={onMessage}
      javaScriptEnabled
      domStorageEnabled
      scalesPageToFit
    />
  );
}
