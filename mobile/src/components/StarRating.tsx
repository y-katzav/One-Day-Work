import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  showLabel?: boolean;
}

export default function StarRating({
  rating, maxStars = 5, size = 20, interactive = false, onRate, showLabel = false,
}: StarRatingProps) {
  const stars = [];
  for (let i = 1; i <= maxStars; i++) {
    const filled = i <= Math.round(rating);
    stars.push(
      interactive ? (
        <TouchableOpacity key={i} onPress={() => onRate?.(i)}>
          <Text style={[styles.star, { fontSize: size }]}>{filled ? '★' : '☆'}</Text>
        </TouchableOpacity>
      ) : (
        <Text key={i} style={[styles.star, { fontSize: size }]}>{filled ? '★' : '☆'}</Text>
      ),
    );
  }

  return (
    <View style={styles.container}>
      {stars}
      {showLabel && <Text style={styles.label}>{rating.toFixed(1)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  star: { color: COLORS.accent },
  label: { marginLeft: SPACING.xs, fontSize: 14, fontWeight: '600', color: COLORS.text },
});
