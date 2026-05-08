import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useRoute, RouteProp } from '@react-navigation/native';
import { AuthenticatedStackParamList } from '../types/navigation';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { useFocusEffect } from '@react-navigation/native';
import { useHeader } from '../context/HeaderContext';

import { useTheme } from '../context/ThemeContext';
import PDFSubHeader from '../components/ui/PDFSubHeader';
import { showInterstitialAd, preloadAd } from '../services/ads';
import EliteModal from '../components/ui/EliteModal';

export default function PDFViewerScreen() {
    const { colors, theme } = useTheme();
    const route = useRoute<RouteProp<AuthenticatedStackParamList, 'PDFViewer'>>();
    const { title, url, localUri, showAd } = route.params;
    const { setHeaderConfig } = useHeader();
    const [downloading, setDownloading] = useState(false);
    const [alertConfig, setAlertConfig] = useState({ visible: false, title: '', message: '', type: 'info' as any });

    useFocusEffect(useCallback(() => {
        const displayTitle = title && title.length > 20 
            ? title.substring(0, 20) + '...' 
            : (title || 'DOCUMENT VIEW');
            
        setHeaderConfig({ 
            title: displayTitle, 
            isResultView: false, 
            showBack: true 
        });
    }, [title]));

    const handleAction = async () => {
        if (localUri) {
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(localUri, { 
                    mimeType: 'application/pdf', 
                    dialogTitle: 'Open PDF with...',
                    UTI: 'com.adobe.pdf' 
                });
            }
        } else {
            try {
                setDownloading(true);
                const fileName = `AKTU_PYQ_${Date.now()}.pdf`;
                const fileUri = FileSystem.documentDirectory + fileName; 
                const downloadResult = await FileSystem.downloadAsync(url, fileUri);
                
                if (await Sharing.isAvailableAsync()) {
                    await Sharing.shareAsync(downloadResult.uri, { 
                        mimeType: 'application/pdf',
                        UTI: 'com.adobe.pdf'
                    });
                } else {
                    setAlertConfig({
                        visible: true,
                        title: 'Success',
                        message: 'Document has been successfully synchronized and saved to your internal storage.',
                        type: 'success'
                    });
                }
            } catch (e) {
                setAlertConfig({
                    visible: true,
                    title: 'Sync Failed',
                    message: 'Unable to download the requested PDF. Please check your network and try again.',
                    type: 'error'
                });
            } finally {
                setDownloading(false);
            }
        }
    };

    const getViewerUrl = () => {
        if (localUri) return localUri;
        if (Platform.OS === 'android') {
            return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
        }
        return url;
    };

    useEffect(() => {
        preloadAd();
        if (showAd) {
            showInterstitialAd(() => {

            });
        }
    }, [showAd]);

    return (
        <View className="flex-1" style={{ backgroundColor: colors.background }}>
            
            <PDFSubHeader 
                localUri={localUri || null} 
                downloading={downloading} 
                onAction={handleAction} 
            />

            {Platform.OS === 'android' && localUri && (
                <View className="p-3 flex-row items-center justify-between" style={{ backgroundColor: `${colors.primary}15` }}>
                    <Text style={{ color: colors.primary }} className="text-[10px] font-bold flex-1 mr-2 uppercase tracking-wider">
                        Native Android viewer recommended for large PDFs.
                    </Text>
                    <TouchableOpacity onPress={handleAction} style={{ backgroundColor: colors.primary }} className="px-4 py-1.5 rounded-full">
                        <Text className="text-white text-[10px] font-black uppercase">Open In App</Text>
                    </TouchableOpacity>
                </View>
            )}

            <WebView
                source={{ uri: getViewerUrl() }}
                startInLoadingState={true}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                renderLoading={() => (
                    <View className="absolute inset-0 justify-center items-center z-10" style={{ backgroundColor: colors.background }}>
                        <ActivityIndicator size="large" color={colors.primary} />
                        <Text style={{ color: colors.textMuted }} className="mt-4 text-[10px] font-black uppercase tracking-[3px]">Synchronizing Knowledge...</Text>
                    </View>
                )}
                scalesPageToFit={true}
                originWhitelist={['*']}
                allowFileAccess={true}
                allowUniversalAccessFromFileURLs={true}
                allowFileAccessFromFileURLs={true}
                mixedContentMode="always"
                className="flex-1"
                style={{ backgroundColor: colors.background }}
            />

            <EliteModal
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
            />
        </View>
    );
}
