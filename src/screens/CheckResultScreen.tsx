import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState } from 'react';
import { InteractionManager, Animated as RNAnimated, ScrollView, View } from 'react-native';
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
import CustomKeyboard from '../components/ui/CustomKeyboard';
import TurnstileCaptcha from '../components/ui/TurnstileCaptcha';
import { preloadAd } from '../services/ads';
import { trackEvent, trackScreenView } from '../services/analytics';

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
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const selectionRef = useRef({ start: 0, end: 0 });

  const updateSelection = (sel: { start: number; end: number }) => {
    selectionRef.current = sel;
    setSelection(sel);
  };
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
    return () => task.cancel();
  }, [loadData, setHeaderConfig]));

  const handleFetch = async () => {
    if (!rollNo || rollNo.length < 5) {
      setModalConfig({ visible: true, title: 'Invalid Roll Number', message: 'Please enter a valid roll number.', type: 'error' });
      return;
    }
    setLoading(true);
    const cached = await getCachedResult(rollNo);
    if (cached) {
      setShowPrompt(true);
      setLoading(false);
      return;
    }

    await saveLastRollNo(rollNo);
    trackEvent('fetch_result', { roll_number: rollNo, type: 'live' });

    // 🚀 CONCURRENT STRATEGY:
    // 1. Navigate to ResultScreen immediately — it starts fetching API in background
    // 2. Show interstitial ad at the same time (fire-and-forget)
    // 3. By the time ad closes, result is already being fetched
    // 4. No second ad shown after result loads
    navigation.navigate('ResultTab', { screen: 'Result', params: { rollNo, forceRefresh: true, captchaToken } });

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

  const formatHistoryTime = (ts: number) => {
    const diff = new Date().getTime() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={{ paddingTop: 15, paddingBottom: isKeyboardVisible ? 400 : 120, paddingHorizontal: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <HeroImage animatedValue={new RNAnimated.Value(isKeyboardVisible ? 1 : 0)} />

        <RollNumberInput
          rollNo={rollNo} onChange={setRollNo} selection={selection}
          onSelectionChange={updateSelection} onSubmit={handleFetch}
          onClear={async () => { setRollNo(''); updateSelection({ start: 0, end: 0 }); await saveLastRollNo(''); }}
          onFocus={() => setIsKeyboardVisible(true)}
        />

        <TurnstileCaptcha
          siteKey={SITE_KEY}
          visible={false} // Run in BG but don't block here
          onVerify={(token) => {
            setCaptchaToken(token);
            setIsVerified(true);
          }}
          onError={() => setIsVerified(false)}
        />

        <PlaybackControls
          onFetch={handleFetch} onToggleHistory={() => { }} showHistory={false}
          onSkipBack={() => { const num = parseInt(rollNo); if (!isNaN(num)) setRollNo(String(num - 1)); }}
          onSkipForward={() => { const num = parseInt(rollNo); if (!isNaN(num)) setRollNo(String(num + 1)); }}
          loading={loading}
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
              onDelete={async (rn) => { await deleteCachedResult(rn); await loadHistory(); }}
              formatHistoryTime={formatHistoryTime}
            />

            <View className="mt-8">
              <AdaptiveBannerAd />
            </View>
          </>
        )}
      </ScrollView>

      <CustomKeyboard
        visible={isKeyboardVisible}
        bottomOffset={TAB_BAR_HEIGHT}
        onPress={(key) => {
          if (rollNo.length < 14) {
            setRollNo(prev => {
              const { start, end } = selectionRef.current;
              const newStr = prev.substring(0, start) + key + prev.substring(end);
              updateSelection({ start: start + 1, end: start + 1 });
              return newStr;
            });
          }
        }}
        onDelete={() => {
          setRollNo(prev => {
            const { start, end } = selectionRef.current;
            if (start === end) {
              if (start > 0) {
                const newStr = prev.substring(0, start - 1) + prev.substring(start);
                updateSelection({ start: start - 1, end: start - 1 });
                return newStr;
              }
              return prev;
            } else {
              const newStr = prev.substring(0, start) + prev.substring(end);
              updateSelection({ start: start, end: start });
              return newStr;
            }
          });
        }}
        onDone={() => setIsKeyboardVisible(false)}
      />

      <ResultOverlays
        showPrompt={showPrompt}
        rollNo={rollNo}
        modalConfig={modalConfig}
        onPromptCancel={() => setShowPrompt(false)}
        onPromptViewCached={() => { setShowPrompt(false); navigation.navigate('Result', { rollNo, forceRefresh: false }); }}
        onPromptFetchNew={async () => {
          setShowPrompt(false);
          await saveLastRollNo(rollNo);
          setLoading(true);

          setTimeout(() => {
            navigation.navigate('ResultTab', { screen: 'Result', params: { rollNo, forceRefresh: true, captchaToken } });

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
