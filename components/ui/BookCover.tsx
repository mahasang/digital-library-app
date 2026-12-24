import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { shadows } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type BookCoverProps = {
  uri?: string | null;
  width: number | `${number}%`;
  height: number;
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
};

/** ปกหนังสือแบบมีสัน (เงาด้านซ้าย) มุมขวามน ใช้ทุกที่ที่แสดงปกงานวิจัย */
export function BookCover({ uri, width, height, iconSize = 28, style }: BookCoverProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.book, shadows.md, { width, height, backgroundColor: colors.primaryLight }, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" transition={200} />
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="book" size={iconSize} color={colors.primary} />
        </View>
      )}
      <View style={styles.spine} />
    </View>
  );
}

const styles = StyleSheet.create({
  book: { borderTopLeftRadius: 3, borderBottomLeftRadius: 3, borderTopRightRadius: 8, borderBottomRightRadius: 8, overflow: 'hidden' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: 'rgba(0,0,0,0.18)' },
});
