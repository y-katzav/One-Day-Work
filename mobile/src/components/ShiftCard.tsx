import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from './Card';
import Badge from './Badge';
import StarRating from './StarRating';
import { COLORS, SPACING, FONTS } from '../constants/theme';
import { URGENCY_COLORS } from '../constants/config';

interface ShiftCardProps {
  shift: any;
  onPress?: () => void;
  showDistance?: boolean;
  distance?: number;
}

export default function ShiftCard({ shift, onPress, showDistance, distance }: ShiftCardProps) {
  const startTime = new Date(shift.start_time || shift.startTime);
  const endTime = new Date(shift.end_time || shift.endTime);
  const urgency = shift.urgency_level || shift.urgencyLevel || 'medium';

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
  const totalPay = (shift.hourly_rate || shift.hourlyRate) * hours;

  return (
    <Card onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>{shift.title}</Text>
          <Badge
            label={urgency.toUpperCase()}
            backgroundColor={URGENCY_COLORS[urgency] || COLORS.textLight}
          />
        </View>
        {(shift.business_name || shift.business?.name) && (
          <View style={styles.businessRow}>
            <Text style={styles.businessName}>{shift.business_name || shift.business?.name}</Text>
            {(shift.business_rating || shift.business?.ratingAvg) && (
              <StarRating rating={shift.business_rating || shift.business?.ratingAvg || 0} size={14} showLabel />
            )}
          </View>
        )}
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.detailIcon}>📅</Text>
          <Text style={styles.detailText}>{formatDate(startTime)}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailIcon}>⏰</Text>
          <Text style={styles.detailText}>{formatTime(startTime)} - {formatTime(endTime)} ({hours.toFixed(1)}h)</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailIcon}>💰</Text>
          <Text style={styles.payText}>${shift.hourly_rate || shift.hourlyRate}/hr (${totalPay.toFixed(0)} total)</Text>
        </View>
        {showDistance && distance != null && (
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>📍</Text>
            <Text style={styles.detailText}>{distance.toFixed(1)} km away</Text>
          </View>
        )}
        <View style={styles.detailRow}>
          <Text style={styles.detailIcon}>🏢</Text>
          <Text style={styles.detailText} numberOfLines={1}>{shift.address}</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: SPACING.sm },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  title: { ...FONTS.h3, flex: 1 },
  businessRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.xs },
  businessName: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  details: { gap: SPACING.xs },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  detailIcon: { fontSize: 14, width: 20, textAlign: 'center' },
  detailText: { fontSize: 14, color: COLORS.textSecondary },
  payText: { fontSize: 14, color: COLORS.secondary, fontWeight: '700' },
});
