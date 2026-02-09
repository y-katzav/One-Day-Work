import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/Card';
import LoadingScreen from '../../components/LoadingScreen';
import { paymentsAPI } from '../../api/profiles';

export default function EarningsScreen() {
  const [earnings, setEarnings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEarnings = async () => {
    try {
      const { data } = await paymentsAPI.getEarnings();
      setEarnings(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchEarnings(); }, []);

  if (loading) return <LoadingScreen message="Loading earnings..." />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Earnings</Text>

      <View style={styles.summary}>
        <View style={[styles.summaryCard, { backgroundColor: COLORS.primary }]}>
          <Text style={styles.summaryLabel}>Total Earned</Text>
          <Text style={styles.summaryValue}>${earnings?.totalEarned?.toFixed(2) || '0.00'}</Text>
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCardSmall, SHADOWS.sm]}>
            <Text style={styles.smallLabel}>Pending</Text>
            <Text style={styles.smallValue}>${earnings?.pendingPayout?.toFixed(2) || '0.00'}</Text>
          </View>
          <View style={[styles.summaryCardSmall, SHADOWS.sm]}>
            <Text style={styles.smallLabel}>Transferred</Text>
            <Text style={[styles.smallValue, { color: COLORS.success }]}>${earnings?.transferred?.toFixed(2) || '0.00'}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Payment History</Text>
      <FlatList
        data={earnings?.payments || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.paymentRow}>
              <View>
                <Text style={styles.paymentTitle}>{item.shiftMatch?.shift?.title || 'Shift'}</Text>
                <Text style={styles.paymentBiz}>{item.shiftMatch?.shift?.business?.name}</Text>
                <Text style={styles.paymentDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
              </View>
              <Text style={styles.paymentAmount}>+${item.workerPayout.toFixed(2)}</Text>
            </View>
          </Card>
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchEarnings(); }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  title: { ...FONTS.h2, paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
  summary: { padding: SPACING.lg },
  summaryCard: { padding: SPACING.lg, borderRadius: RADIUS.lg, marginBottom: SPACING.md },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  summaryValue: { color: COLORS.white, fontSize: 36, fontWeight: '700', marginTop: SPACING.xs },
  summaryRow: { flexDirection: 'row', gap: SPACING.md },
  summaryCardSmall: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.lg, backgroundColor: COLORS.white },
  smallLabel: { fontSize: 12, color: COLORS.textSecondary },
  smallValue: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginTop: SPACING.xs },
  sectionTitle: { ...FONTS.h3, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
  list: { paddingHorizontal: SPACING.lg },
  paymentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paymentTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  paymentBiz: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  paymentDate: { fontSize: 11, color: COLORS.textLight, marginTop: 2 },
  paymentAmount: { fontSize: 18, fontWeight: '700', color: COLORS.success },
});
