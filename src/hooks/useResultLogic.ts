import { useCallback, useEffect, useState } from 'react';
import { InteractionManager } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { preloadAd, showInterstitialAd } from '../services/ads';
import { checkResult } from '../services/api';
import { deleteCachedResult, getCachedResult, saveCachedResult } from '../utils/storage';

export function useResultLogic(rollNo: string, forceRefreshParam: boolean, initialCaptchaToken: string | null, navigation: any) {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [htmlContent, setHtmlContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);
  const [cacheDate, setCacheDate] = useState<string | null>(null);
  const [localCaptchaToken, setLocalCaptchaToken] = useState<string | null>(initialCaptchaToken);
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [modalConfig, setModalConfig] = useState<{ visible: boolean; title: string; message: string; type: 'warning' | 'info'; onConfirm?: () => void }>({
    visible: false,
    title: '',
    message: '',
    type: 'info'
  });

  const fetchLatestResultSilently = async () => {
    try {
      const activeToken = localCaptchaToken || initialCaptchaToken;
      const data = await checkResult(rollNo, activeToken || undefined);
      const html = typeof data === 'string' ? data : (data.result || data.html || data.data || data.message);
      if (html && html.length > 10) {
        setHtmlContent(html);
        saveCachedResult(rollNo, html);
      }
    } catch (e) {

    }
  };

  const fetchResultData = useCallback(async (isForceRefresh = false, overrideToken?: string) => {
    const MIN_LOADING_TIME = 1200;
    const startTime = Date.now();

    setLoading(true);
    setError(null);

    try {
      if (!isForceRefresh) {
        const cached = await getCachedResult(rollNo);
        if (cached?.html && cached.html.length > 10) {
          setHtmlContent(cached.html);
          setIsFromCache(true);
          setCacheDate(new Date(cached.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }));
          setLoading(false);

          InteractionManager.runAfterInteractions(() => {
            fetchLatestResultSilently();
          });
          return;
        }
      }

      const activeToken = overrideToken || localCaptchaToken || initialCaptchaToken;

      // 🚀 CONCURRENT STRATEGY: Fetch data and show ad at the same time
      const fetchPromise = checkResult(rollNo, activeToken || undefined);
      const adPromise = new Promise<void>((resolve) => {
        if (isForceRefresh) {
          showInterstitialAd(() => resolve());
        } else {
          resolve();
        }
      });

      const [fetchResult] = await Promise.all([fetchPromise, adPromise]);

      const html = typeof fetchResult === 'string' ? fetchResult :
        (fetchResult.result || fetchResult.html || fetchResult.data || fetchResult.message || JSON.stringify(fetchResult));

      if (!html || html.length < 10) throw new Error('Result not found or invalid format.');

      setHtmlContent(html);
      setIsFromCache(false);
      setCacheDate(null);
      await saveCachedResult(rollNo, html);

      if (user) {
        updateUser({ resultCount: (user.resultCount || 0) + 1 });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch result.');
    } finally {
      const elapsed = Date.now() - startTime;
      if (elapsed < MIN_LOADING_TIME) {
        await new Promise(res => setTimeout(res, MIN_LOADING_TIME - elapsed));
      }
      setLoading(false);
    }
  }, [rollNo, user, updateUser, localCaptchaToken, initialCaptchaToken]);

  const handleRefresh = () => {
    setModalConfig({
      visible: true,
      title: 'Re-fetch Live',
      message: 'This will fetch the latest academic record from the AKTU portal.',
      type: 'info',
      onConfirm: () => {
        setModalConfig(prev => ({ ...prev, visible: false }));
        setLoading(true);

        // Always clear existing token to force a fresh captcha challenge
        setLocalCaptchaToken(null);
        
        // Show ad first, then show captcha
        showInterstitialAd(() => {
          setShowCaptcha(true);
        });
      }
    });
  };

  const handleRetry = () => {
    // If it was a force refresh or it failed, we should probably ask for captcha again
    setLocalCaptchaToken(null);
    showInterstitialAd(() => {
      setShowCaptcha(true);
    });
  };

  const handleDeleteCache = () => {
    setModalConfig({
      visible: true,
      title: 'Delete Data',
      message: `Remove saved result for ${rollNo}?`,
      type: 'warning',
      onConfirm: async () => {
        setModalConfig(prev => ({ ...prev, visible: false }));
        await deleteCachedResult(rollNo);
        navigation.goBack();
      }
    });
  };

  useEffect(() => {
    preloadAd();
  }, []);

  return {
    loading,
    htmlContent,
    error,
    isFromCache,
    cacheDate,
    localCaptchaToken,
    setLocalCaptchaToken,
    showCaptcha,
    setShowCaptcha,
    modalConfig,
    setModalConfig,
    fetchResultData,
    handleRefresh,
    handleRetry,
    handleDeleteCache,
    setLoading
  };
}
