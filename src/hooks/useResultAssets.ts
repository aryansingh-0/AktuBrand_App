import { useState, useEffect } from 'react';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';

const LOCAL_ASSETS: Record<string, any> = {
  'AKTUBanner.jpg': require('../../assets/images/Site/AKTUBanner.jpg'),
  'watermark_logo_white.png': require('../../assets/images/Site/watermark_logo_white.png'),
};

export function useResultAssets() {
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [assetDataMap, setAssetDataMap] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadAssets() {
      try {
        const dataMap: Record<string, string> = {};
        for (const [name, value] of Object.entries(LOCAL_ASSETS)) {
          const asset = Asset.fromModule(value);
          await asset.downloadAsync();
          const base64 = await FileSystem.readAsStringAsync(asset.localUri || asset.uri, { encoding: 'base64' });
          dataMap[name] = `data:${name.endsWith('.jpg') ? 'image/jpeg' : 'image/png'};base64,${base64}`;
        }
        setAssetDataMap(dataMap);
      } catch (err) {
        console.error('Asset Load Error:', err);
      } finally {
        setAssetsLoaded(true);
      }
    }
    loadAssets();
  }, []);

  return { assetsLoaded, assetDataMap };
}
