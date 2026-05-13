import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState, useEffect } from 'react';
import { InteractionManager, Animated as RNAnimated, ScrollView, View, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeader } from '../context/HeaderContext';
import { useTheme } from '../context/ThemeContext';
import { ResultStackParamList } from '../types/navigation';
import {
  deleteCachedResult,
  getAllCachedRollNumbers,
  getCachedResult,
  getLastRollNo,
  saveLastRollNo
} from '../utils/storage';

import HeroImage from '../components/result/HeroImage';
import PlaybackControls from '../components/result/PlaybackControls';
import ResultHistoryList from '../components/result/ResultHistoryList';
import ResultOverlays from '../components/result/ResultOverlays';
import RollNumberInput from '../components/result/RollNumberInput';
import AdaptiveBannerAd from '../components/ui/AdaptiveBannerAd';
import TurnstileCaptcha from '../components/ui/TurnstileCaptcha';
import { preloadAd } from '../services/ads';
import { trackEvent, trackScreenView } from '../services/analytics';
import BackgroundGlows from '../components/ui/BackgroundGlows';

interface CachedEntry {
  rollNo: string;
  timestamp: number;
}

interface ModalState {
  visible: boolean;
  title: string;
  message: string;
  type: 'error' | 'success' | 'warning' | 'info';
}

export default function CheckResultScreen({ navigation }: { navigation: StackNavigationProp<ResultStackParamList, 'CheckResult'> }) {
  const [rollNo, setRollNo] = useState('');
  const normalizedRollNo = rollNo ? String(parseInt(rollNo, 10)) : ''; // numeric for API
  const [cachedResults, setCachedResults] = useState<CachedEntry[]>([]);
  const { setHeaderConfig } = useHeader();
  const { theme, colors } = useTheme();
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [modalConfig, setModalConfig] = useState<ModalState>({
    visible: false, title: '', message: '', type: 'info'
  });
  const insets = useSafeAreaInsets();
  const TAB_BAR_HEIGHT = 65;

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);

  // 🛡️ Replace with your actual Turnstile Site Key
  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

  const scrollViewRef = useRef<ScrollView>(null);
  const prevHistoryCount = useRef<number | null>(null);

  const loadHistory = useCallback(async () => {
    const all = await getAllCachedRollNumbers();
    const entries: CachedEntry[] = [];
    for (const rn of all) {
      const c = await getCachedResult(rn);
      if (c) entries.push({ rollNo: rn, timestamp: c.timestamp });
    }
    entries.sort((a, b) => b.timestamp - a.timestamp);

    // 🎓 Educational UX: If this is the user's VERY FIRST fetch, scroll to show them history
    if (prevHistoryCount.current === 0 && entries.length === 1) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 400, animated: true });
        setModalConfig({
          visible: true,
          title: 'Result Saved! 🎓',
          message: 'Your first result has been securely archived. You can now view it anytime from your history—even if the university portal is down!',
          type: 'success'
        });
      }, 800);
    }

    setCachedResults(entries);
    prevHistoryCount.current = entries.length;
  }, []);

  const loadData = useCallback(async () => {
    const lastRoll = await getLastRollNo();
    if (lastRoll) setRollNo(lastRoll);
    await loadHistory();
  }, [loadHistory]);

  const [loading, setLoading] = useState(false);

  useFocusEffect(useCallback(() => {
    // 🎭 Silky Smooth Transitions: Delay heavy work until animation ends
    const task = InteractionManager.runAfterInteractions(() => {
      loadData();
      preloadAd();
    });
    setLoading(false); // Reset loading when focused
    setHeaderConfig({ title: 'AKTU RESULTS', isResultView: false, showBack: false });
    trackScreenView('CheckResult', 'CheckResultScreen');
    const keyboardShow = Keyboard.addListener('keyboardDidShow', () => setIsKeyboardVisible(true));
    const keyboardHide = Keyboard.addListener('keyboardDidHide', () => setIsKeyboardVisible(false));
    return () => {
      task.cancel();
      keyboardShow.remove();
      keyboardHide.remove();
    };
  }, [loadData, setHeaderConfig]));

  const handleFetch = async () => {
    if (!normalizedRollNo || normalizedRollNo.length < 5) {
      setModalConfig({ visible: true, title: 'Invalid Roll Number', message: 'Please enter a valid roll number.', type: 'error' });
      return;
    }
    setLoading(true);
    const cached = await getCachedResult(normalizedRollNo);
    if (cached) {
      setShowPrompt(true);
      setLoading(false);
      return;
    }

    await saveLastRollNo(normalizedRollNo);
    trackEvent('fetch_result', { roll_number: normalizedRollNo, type: 'live' });

    // 🚀 CONCURRENT STRATEGY:
    // 1. Navigate to ResultScreen immediately — it starts fetching API in background
    // 2. Show interstitial ad at the same time (fire-and-forget)
    // 3. By the time ad closes, result is already being fetched
    // 4. No second ad shown after result loads
    navigation.navigate('Result', { rollNo: normalizedRollNo, forceRefresh: true, captchaToken });

    // 🛡️ Reset captcha for next use
    setIsVerified(false);
    setCaptchaToken(null);
  };

  const handleOpenCached = async (rn: string) => {
    await saveLastRollNo(rn);
    setRollNo(rn);
    trackEvent('fetch_result', { roll_number: rn, type: 'cached' });
    navigation.navigate('Result', { rollNo: rn, forceRefresh: false });
  };

  const handleDelete = async (rn: string) => {
    await deleteCachedResult(rn);
    await loadHistory();
  };

  const formatHistoryTime = (ts: number) => {
    const diff = new Date().getTime() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const keyboardAnim = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    RNAnimated.timing(keyboardAnim, {
      toValue: isKeyboardVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isKeyboardVisible]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={{ paddingTop: 15, paddingBottom: isKeyboardVisible ? 400 : 160, paddingHorizontal: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ✨ Global Background Light Effects */}
        <BackgroundGlows />
        <HeroImage 
          animatedValue={keyboardAnim} 
          showCaptcha={!isVerified && !isKeyboardVisible}
          captcha={
            <TurnstileCaptcha
              siteKey={SITE_KEY}
              visible={!isVerified}
              noContainer={true}
              onVerify={(token) => {
                setCaptchaToken(token);
                setIsVerified(true);
              }}
              onError={() => setIsVerified(false)}
            />
          }
        />

        <RollNumberInput
          rollNo={rollNo} onChange={(text) => {
            setRollNo(text);
            setIsVerified(false);
            setCaptchaToken(null);
          }}
          onSubmit={handleFetch}
          onClear={async () => { setRollNo(''); await saveLastRollNo(''); }}
          onFocus={() => {}}
        />

        {/* 🛡️ In-Place Captcha: Only visible when keyboard is active */}
        {isKeyboardVisible && !isVerified && (
          <View style={{ marginBottom: 12 }}>
            <TurnstileCaptcha
              siteKey={SITE_KEY}
              visible={true}
              onVerify={(token) => {
                setCaptchaToken(token);
                setIsVerified(true);
              }}
              onError={() => setIsVerified(false)}
            />
          </View>
        )}

        <PlaybackControls
          onFetch={handleFetch} onToggleHistory={() => { }} showHistory={false}
          onSkipBack={() => { const num = parseInt(rollNo); if (!isNaN(num)) setRollNo(String(num - 1)); setIsVerified(false); setCaptchaToken(null); }}
          onSkipForward={() => { const num = parseInt(rollNo); if (!isNaN(num)) setRollNo(String(num + 1)); setIsVerified(false); setCaptchaToken(null); }}
          loading={loading}
          disabled={!isVerified}
        />

        {!isKeyboardVisible && (
          <>
            {cachedResults.length > 0 && (
              <View className="mb-8 mt-8">
                <AdaptiveBannerAd />
              </View>
            )}

            <ResultHistoryList
              cachedResults={cachedResults}
              onOpen={handleOpenCached}
              onDelete={handleDelete}
              formatHistoryTime={formatHistoryTime}
            />

            <View className="mt-8 mb-5">
              <AdaptiveBannerAd />
            </View>
          </>
        )}
      </ScrollView>


      <ResultOverlays
        showPrompt={showPrompt}
        rollNo={normalizedRollNo}
        modalConfig={modalConfig}
        onPromptCancel={() => setShowPrompt(false)}
        onPromptViewCached={() => { setShowPrompt(false); navigation.navigate('Result', { rollNo: normalizedRollNo, forceRefresh: false }); }}
        onPromptFetchNew={async () => {
          setShowPrompt(false);
          await saveLastRollNo(normalizedRollNo);
          setLoading(true);

          setTimeout(() => {
            navigation.navigate('Result', { rollNo: normalizedRollNo, forceRefresh: true, captchaToken });

            // 🛡️ Reset verification for next time
            setIsVerified(false);
            setCaptchaToken(null);
          }, 300);
        }}
        onModalConfirm={() => setModalConfig({ ...modalConfig, visible: false })}
        onModalClose={() => setModalConfig({ ...modalConfig, visible: false })}
      />
    </View>
  );
}
