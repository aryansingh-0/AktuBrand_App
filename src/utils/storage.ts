import AsyncStorage from '@react-native-async-storage/async-storage';

const LAST_ROLL_NO_KEY = '@aktu_last_roll_no';
const LAST_RESULT_KEY = '@aktu_last_result';
const CACHED_RESULT_PREFIX = '@aktu_cached_result_';

export const saveLastRollNo = async (rollNo: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(LAST_ROLL_NO_KEY, rollNo);
  } catch (e) {
    console.error('Error saving roll no', e);
  }
};

export const getLastRollNo = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(LAST_ROLL_NO_KEY);
  } catch (e) {
    console.error('Error getting roll no', e);
    return null;
  }
};

export const saveLastResult = async (resultData: any): Promise<void> => {
  try {
    await AsyncStorage.setItem(LAST_RESULT_KEY, JSON.stringify(resultData));
  } catch (e) {
    console.error('Error saving result', e);
  }
};

export const getLastResult = async (): Promise<any | null> => {
  try {
    const data = await AsyncStorage.getItem(LAST_RESULT_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Error getting last result', e);
    return null;
  }
};

// ─── Result Cache by Roll Number ─────────────────────────────────────

export const saveCachedResult = async (rollNo: string, html: string): Promise<void> => {
  try {
    const cacheEntry = JSON.stringify({
      html,
      timestamp: Date.now(),
      rollNo,
    });
    await AsyncStorage.setItem(`${CACHED_RESULT_PREFIX}${rollNo}`, cacheEntry);

    // Also update the cached roll numbers index
    const indexRaw = await AsyncStorage.getItem('@aktu_cached_index');
    const index: string[] = indexRaw ? JSON.parse(indexRaw) : [];
    if (!index.includes(rollNo)) {
      index.push(rollNo);
      await AsyncStorage.setItem('@aktu_cached_index', JSON.stringify(index));
    }
  } catch (e) {
    console.error('Error saving cached result', e);
  }
};

export const getCachedResult = async (rollNo: string): Promise<{ html: string; timestamp: number } | null> => {
  try {
    const data = await AsyncStorage.getItem(`${CACHED_RESULT_PREFIX}${rollNo}`);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Error getting cached result', e);
    return null;
  }
};

export const deleteCachedResult = async (rollNo: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(`${CACHED_RESULT_PREFIX}${rollNo}`);

    // Update index
    const indexRaw = await AsyncStorage.getItem('@aktu_cached_index');
    const index: string[] = indexRaw ? JSON.parse(indexRaw) : [];
    const updated = index.filter((r) => r !== rollNo);
    await AsyncStorage.setItem('@aktu_cached_index', JSON.stringify(updated));
  } catch (e) {
    console.error('Error deleting cached result', e);
  }
};

export const getAllCachedRollNumbers = async (): Promise<string[]> => {
  try {
    const indexRaw = await AsyncStorage.getItem('@aktu_cached_index');
    return indexRaw ? JSON.parse(indexRaw) : [];
  } catch (e) {
    console.error('Error getting cached index', e);
    return [];
  }
};
