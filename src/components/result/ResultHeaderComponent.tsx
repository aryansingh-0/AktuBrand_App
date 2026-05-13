import { View } from 'react-native';
import ResultHeader from './ResultHeader';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { useHeader } from '../../context/HeaderContext';

interface ResultHeaderComponentProps {
  rollNo: string;
  isFromCache: boolean;
  cacheDate: string | null;
  onPrint: () => void;
  onRefresh: () => void;
  onDelete: () => void;
  loading?: boolean;
}

export default function ResultHeaderComponent({
  rollNo,
  isFromCache,
  cacheDate,
  onPrint,
  onRefresh,
  onDelete,
  loading = false,
}: ResultHeaderComponentProps) {
  const navigation = useNavigation();
  const { setHeaderConfig } = useHeader();
  const { colors } = useTheme();

  return (
    <ResultHeader
      rollNo={rollNo}
      isFromCache={isFromCache}
      cacheDate={cacheDate}
      onBack={() => navigation.goBack()}
      onPrint={onPrint}
      onRefresh={onRefresh}
      onDelete={onDelete}
      loading={loading}
    />
  );
}

