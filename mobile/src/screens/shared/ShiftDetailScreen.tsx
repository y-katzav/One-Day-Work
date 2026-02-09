import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import StarRating from '../../components/StarRating';
import LoadingScreen from '../../components/LoadingScreen';
import { URGENCY_COLORS, SHIFT_STATUS_LABELS } from '../../constants/config';
import { shiftsAPI } from '../../api/shifts';
import { useAuthStore } from '../../store/authStore';

export default function ShiftDetailScreen({ route, navigation }: { route: any; navigation: any }) {
  const { shiftId } = route.params;
  const [shift, setShift] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const user = useAuthStore((s) => s.user);
  const isWorker = user?.type === 'worker';

  useEffect(() => {
    shiftsAPI.getById(shiftId)
      .then(({ data }) => setShift(data))
      .catch(() => Alert.alert('Error', 'Failed to load shift'))
      .finally(() => setLoading(false));
  }, [shiftId]);

  const handleAccept = async () => {
    setActionLoading(true);
    try {
      await shiftsAPI.accept(shiftId);
      Alert.alert('Accepted!', 'You have accepted this shift.');
      const { data } = await shiftsAPI.getById(shiftId);
      setShift(data);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to accept');
    } finally { setActionLoading(false); }
  };

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      await shiftsAPI.checkIn(shiftId, { latitude: 40.7128, longitude: -74.006 });
      Alert.alert('Checked In!', 'You have checked in for this shift.');
      const { data } = await shiftsAPI.getById(shiftId);
      setShift(data);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to check in');
    } finally { setActionLoading(false); }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      await shiftsAPI.checkOut(shiftId, { latitude: 40.7128, longitude: -74.006 });
      Alert.alert('Checked Out!', 'Shift completed. Please rate your experience.');
      const { data } = await shiftsAPI.getById(shiftId);
      setShift(data);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to check out');
    } finally { setActionLoading(false); }
  };

  if (loading) return <LoadingScreen />;
  if (!shift) return null;

  const startTime = new Date(shift.startTime);
  const endTime = new Date(shift.endTime);
  const hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
  const totalPay = shift.hourlyRate * hours;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>{shift.title}</Text>
        <View style={styles.badges}>
          <Badge label={SHIFT_STATUS_LABELS[shift.status] || shift.status}
            backgroundColor={shift.status === 'open' ? COLORS.success : shift.status === 'completed' ? COLORS.gray[400] : COLORS.info} size="md" />
          <Badge label={shift.urgencyLevel.toUpperCase()} backgroundColor={URGENCY_COLORS[shift.urgencyLevel]} size="md" />
        </View>
      </View>

      {shift.business && (
        <Card>
          <Text style={styles.sectionTitle}>Business</Text>
          <Text style={styles.bizName}>{shift.business.name}</Text>
          <StarRating rating={shift.business.ratingAvg} size={16} showLabel />
          <Text style={styles.bizCategory}>{shift.business.category?.replace('_', ' ')}</Text>
        </Card>
      )}

      <Card>
        <Text style={styles.sectionTitle}>Shift Details</Text>
        <View style={styles.detailGrid}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{startTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Time</Text>
            <Text style={styles.detailValue}>
              {startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} - {endTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Duration</Text>
            <Text style={styles.detailValue}>{hours.toFixed(1)} hours</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Pay Rate</Text>
            <Text style={[styles.detailValue, { color: COLORS.secondary, fontWeight: '700' }]}>${shift.hourlyRate}/hr</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Total Pay</Text>
            <Text style={[styles.detailValue, { color: COLORS.secondary, fontWeight: '700' }]}>${totalPay.toFixed(2)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{shift.address}</Text>
          </View>
        </View>
      </Card>

      {shift.description && (
        <Card>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{shift.description}</Text>
        </Card>
      )}

      {shift.requiredSkills?.length > 0 && (
        <Card>
          <Text style={styles.sectionTitle}>Required Skills</Text>
          <View style={styles.skillsRow}>
            {shift.requiredSkills.map((ss: any) => (
              <Badge key={ss.id} label={ss.skill?.name || 'Skill'} backgroundColor={COLORS.primaryLight} size="md" />
            ))}
          </View>
        </Card>
      )}

      {isWorker && shift.status === 'open' && (
        <Button title="Accept Shift" onPress={handleAccept} loading={actionLoading} size="lg" style={styles.actionBtn} />
      )}
      {isWorker && shift.status === 'matched' && (
        <Button title="Check In" onPress={handleCheckIn} loading={actionLoading} size="lg"
          variant="secondary" style={styles.actionBtn} />
      )}
      {isWorker && shift.status === 'in_progress' && (
        <Button title="Check Out" onPress={handleCheckOut} loading={actionLoading} size="lg"
          variant="danger" style={styles.actionBtn} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg },
  header: { marginBottom: SPACING.md },
  title: { ...FONTS.h1, marginBottom: SPACING.sm },
  badges: { flexDirection: 'row', gap: SPACING.sm },
  sectionTitle: { ...FONTS.medium, fontWeight: '700', marginBottom: SPACING.sm },
  bizName: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  bizCategory: { fontSize: 13, color: COLORS.textSecondary, marginTop: SPACING.xs, textTransform: 'capitalize' },
  detailGrid: { gap: SPACING.sm },
  detailItem: { flexDirection: 'row', justifyContent: 'space-between' },
  detailLabel: { fontSize: 14, color: COLORS.textSecondary },
  detailValue: { fontSize: 14, color: COLORS.text, fontWeight: '500', textAlign: 'right', flex: 1, marginLeft: SPACING.md },
  description: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  actionBtn: { marginTop: SPACING.md },
});
