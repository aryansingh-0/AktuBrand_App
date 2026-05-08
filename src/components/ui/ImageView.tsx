import { useState } from 'react';
import { Animated, ImageSourcePropType, View } from 'react-native';

interface ImageViewProps {
    uri?: string;
    source?: ImageSourcePropType;
    height?: number;
}

import { useTheme } from '../../context/ThemeContext';

export default function ImageView({ uri, source, height = 200 }: ImageViewProps) {
    const { colors } = useTheme();
    const [loading, setLoading] = useState(true);
    const opacity = useState(new Animated.Value(0))[0];

    const handleLoad = () => {
        setLoading(false);

        Animated.timing(opacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
        }).start();
    };

    return (
        <View className="">
            <View
                style={{ 
                    height, 
                    backgroundColor: colors.surface, 
                    borderColor: colors.border,
                    elevation: 5,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.2,
                    shadowRadius: 10,
                }}
                className="w-full rounded-[30px] overflow-hidden border"
            >
                {/* Loader */}
                {loading && (
                    <View className="absolute inset-0">
                        <View style={{ backgroundColor: colors.surfaceLight }} className="w-full h-full animate-pulse" />
                    </View>
                )}

                <Animated.Image
                    source={source ? source : { uri }}
                    resizeMode="cover"
                    onLoad={handleLoad}
                    style={{
                        width: '100%',
                        height: '100%',
                        opacity,
                    }}
                />
            </View>
        </View>
    );
}