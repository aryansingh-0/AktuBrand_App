import { RouteProp, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useCallback, useEffect, useRef } from 'react';
import { InteractionManager, View } from 'react-native';
import { WebView } from 'react-native-webview';

import ResultHeaderComponent from '../components/result/ResultHeaderComponent';
import ResultContent from '../components/result/ResultContent';
import ResultModals from '../components/result/ResultModals';
import { useHeader } from '../context/HeaderContext';
import { useTheme } from '../context/ThemeContext';
import { ResultStackParamList } from '../types/navigation';
import { preloadAd, showInterstitialAd } from '../services/ads';
import { useResultAssets } from '../hooks/useResultAssets';
import { useResultLogic } from '../hooks/useResultLogic';
import CaptchaPopup from '../components/result/CaptchaPopup';

interface ResultScreenProps {
  route: RouteProp<ResultStackParamList, 'Result'>;
  navigation: StackNavigationProp<ResultStackParamList, 'Result'>;
}

const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

export default function ResultScreen({ route, navigation }: ResultScreenProps) {
  const { colors } = useTheme();
  const { rollNo, forceRefresh, captchaToken: routeToken } = route.params;
  const { setHeaderConfig } = useHeader();
  const webViewRef = useRef<WebView>(null);

  const { assetsLoaded, assetDataMap } = useResultAssets();
  
  const {
    loading, htmlContent, error, isFromCache, cacheDate,
    localCaptchaToken, setLocalCaptchaToken,
    showCaptcha, setShowCaptcha,
    modalConfig, setModalConfig,
    fetchResultData, handleRefresh, handleRetry, handleDeleteCache, setLoading
  } = useResultLogic(rollNo, forceRefresh, routeToken || null, navigation);

  useFocusEffect(
    useCallback(() => {
      setHeaderConfig({ hidden: true });
      return () => setHeaderConfig({ hidden: false });
    }, [setHeaderConfig])
  );

  useEffect(() => {
    if (assetsLoaded) {
      const task = InteractionManager.runAfterInteractions(() => {
        const hasToken = routeToken || localCaptchaToken;
        if (forceRefresh && !hasToken) {
          setLoading(true);
          // Show ad concurrently/before captcha
          showInterstitialAd(() => {
            setShowCaptcha(true);
          });
        } else {
          fetchResultData(forceRefresh);
        }
      });
      return () => task.cancel();
    }
  }, [assetsLoaded, rollNo]);

  const handlePrintRequest = () => {
    webViewRef.current?.injectJavaScript(`
      (function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'PRINT_HTML', html: document.documentElement.outerHTML }));
      })();
    `);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ResultHeaderComponent
        rollNo={rollNo}
        isFromCache={isFromCache}
        cacheDate={cacheDate}
        onPrint={handlePrintRequest}
        onRefresh={handleRefresh}
        onDelete={handleDeleteCache}
        loading={loading}
      />

      
      <ResultContent
        loading={loading}
        assetsLoaded={assetsLoaded}
        error={error}
        htmlContent={htmlContent}
        assetDataMap={assetDataMap}
        webViewRef={webViewRef}
        onRetry={handleRetry}
      />

      <CaptchaPopup
        visible={showCaptcha}
        siteKey={SITE_KEY}
        onClose={() => setShowCaptcha(false)}
        onVerify={(token) => {
          setLocalCaptchaToken(token);
          setShowCaptcha(false);
          fetchResultData(true, token);
        }}
        onError={() => {
          setShowCaptcha(false);
          setModalConfig({
            visible: true,
            title: 'Verification Failed',
            message: 'Please try again to refresh your result.',
            type: 'warning'
          });
        }}
      />

      <ResultModals
        modalConfig={modalConfig}
        onCloseModal={() => setModalConfig({ ...modalConfig, visible: false })}
      />
    </View>
  );
}

