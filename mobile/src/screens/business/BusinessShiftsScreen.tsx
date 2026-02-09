import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../constants/theme';
import ShiftCard from '../../components/ShiftCard';
import EmptyState from '../../components/EmptyState';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { shiftsAPI } from '../../api/shifts';

const STATUS_TABS = [
  { key: undefined, label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'matched', label: 'Matched' },
  { key: 'in_progress', label: 'Active' },
  { key: 'completed', label: 'Done' },
];

export default function BusinessShiftsScreen({ navigation }: { navigation: any }) {
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<string | undefined>(undefined);

  const fetchShifts = useCallback(async () => {
    try {
      const { data } = await shiftsAPI.getMyPosts(activeTab);
      setShifts(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, [activeTab]);

  useEffect(() => { setLoading(true); fetchShifts(); }, [fetchShifts]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Shifts</Text>
        <Button title="+ Post Shift" onPress={() => navigation.navigate('PostShift')} size="sm" />
      </View>

      <View style={styles.tabs}>
        {STATUS_TABS.map((tab) => (
          <TouchableOpacity key={tab.label} style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}>
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {shifts.length === 0 && !loading ? (
        <EmptyState icon="📝" title="No Shifts Posted" message="Post your first shift and find workers quickly!"
          actionLabel="Post a Shift" onAction={() => navigation.navigate('PostShift')} />
      ) : (
        <FlatList data={shifts} keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ShiftCard shift={item}
              onPress={() => navigation.navigate('ShiftDetail', { shiftId: item.id })} />
          )}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchShifts(); }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.md,
  },
  title: { ...FONTS.h2 },
  tabs: { flexDirection: 'row', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.xs, flexWrap: 'wrap' },
  tab: { paddingVertical: SPACING.xs, paddingHorizontal: SPACING.md, borderRadius: RADIUS.full, backgroundColor: COLORS.gray[200] },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 12, fontWeight: '500', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.white },
  list: { padding: SPACING.lg, paddingTop: 0 },
});
