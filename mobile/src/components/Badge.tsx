import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface BadgeProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  size?: 'sm' | 'md';
}

export default function Badge({ label, color = COLORS.white, backgroundColor = COLORS.primary, size = 'sm' }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor }, size === 'md' && styles.md]}>
      <Text style={[styles.text, { color }, size === 'md' && styles.textMd]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  md: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs },
  text: { fontSize: 11, fontWeight: '600' },
  textMd: { fontSize: 13 },
});
