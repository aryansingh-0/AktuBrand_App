import React, { useMemo } from 'react';
import { View, Platform } from 'react-native';
import * as Print from 'expo-print';
import { ResultSkeleton } from '../ui/Skeleton';
import ResultError from './ResultError';
import ResultWebView from './ResultWebView';
import { useTheme } from '../../context/ThemeContext';

interface ResultContentProps {
  loading: boolean;
  assetsLoaded: boolean;
  error: string | null;
  htmlContent: string;
  assetDataMap: Record<string, string>;
  webViewRef: React.RefObject<any>;
  onRetry: () => void;
}

export default function ResultContent({
  loading,
  assetsLoaded,
  error,
  htmlContent,
  assetDataMap,
  webViewRef,
  onRetry,
}: ResultContentProps) {
  const { colors } = useTheme();

  const injectedJS = useMemo(() => `
    (function() {
      const style = document.createElement('style');
      style.innerHTML = \`
        body { background-color: ${colors.background} !important; color: ${colors.text} !important; font-family: sans-serif; }
        table, tr, td, th { border-color: ${colors.border} !important; color: ${colors.text} !important; }
        span, p, h1, h2, h3, h4, font, div, b, i { color: ${colors.text} !important; }
        .headerclass { background-color: ${colors.surface} !important; color: ${colors.text} !important; }
        * { -webkit-tap-highlight-color: transparent; }
      \`;
      document.head.appendChild(style);

      const dataMap = ${JSON.stringify(assetDataMap)};
      document.querySelectorAll("img").forEach(img => {
        const src = img.getAttribute("src") || "";
        Object.entries(dataMap).forEach(([name, base64]) => { if (src.includes(name)) img.src = base64; });
      });
      document.querySelectorAll(".headerclass").forEach(h => {
        h.onclick = () => {
          const content = document.querySelector(".contentclass[id='" + h.id + "']");
          if (content) content.style.display = content.style.display === "none" ? "block" : "none";
        };
      });
      return true;
    })();
  `, [colors, assetDataMap]);

  const handleMessage = async (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'PRINT_HTML') {
        const printHtml = `<html><head><style>body{font-family:sans-serif;margin:15px;background:white;color:black;}.brand-header{text-align:center;color:#b91c1c;font-weight:bold;font-size:24px;border-bottom:2px solid #b91c1c;padding-bottom:10px;margin-bottom:15px;}table{width:100%!important;border-collapse:collapse;}.print-hide{display:none!important;}</style></head><body><div class="brand-header">AKTU BRAND</div>${data.html}</body></html>`;
        if (Platform.OS === 'web') {
          const w = window.open('', '_blank');
          if (w) { w.document.write(printHtml); w.document.close(); setTimeout(() => w.print(), 500); }
        } else {
          await Print.printAsync({ html: printHtml });
        }
      }
    } catch (err) { console.error('Print Error:', err); }
  };

  if (loading || !assetsLoaded) {
    return (
      <View style={{ flex: 1 }}>
        <ResultSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <ResultError 
        error={error} 
        onRetry={onRetry} 
        onSupport={() => {}} 
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ResultWebView
        htmlContent={htmlContent}
        injectedJS={injectedJS}
        onMessage={handleMessage}
        webViewRef={webViewRef}
      />
    </View>
  );
}

