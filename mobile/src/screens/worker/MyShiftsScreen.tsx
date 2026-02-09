import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../constants/theme';
import ShiftCard from '../../components/ShiftCard';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';
import { shiftsAPI } from '../../api/shifts';

const TABS = [
  { key: undefined, label: 'All' },
  { key: 'accepted', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];

export default function MyShiftsScreen({ navigation }: { navigation: any }) {
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<string | undefined>(undefined);

  const fetchShifts = useCallback(async () => {
    try {
      const { data } = await shiftsAPI.getMyShifts(activeTab);
      setShifts(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, [activeTab]);

  useEffect(() => { setLoading(true); fetchShifts(); }, [fetchShifts]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Shifts</Text>
      <View style={styles.tabs}>
        {TABS.map((tab) => (
          <TouchableOpacity key={tab.label} style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}>
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {shifts.length === 0 && !loading ? (
        <EmptyState icon="📋" title="No Shifts Yet" message="Shifts you accept will appear here." />
      ) : (
        <FlatList data={shifts} keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View>
              <Badge label={item.status.toUpperCase()} backgroundColor={
                item.status === 'accepted' ? COLORS.info : item.status === 'completed' ? COLORS.success : COLORS.textLight
              } size="sm" />
              <ShiftCard shift={item.shift}
                onPress={() => navigation.navigate('ShiftDetail', { shiftId: item.shift.id })} />
            </View>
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
  title: { ...FONTS.h2, paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
  tabs: { flexDirection: 'row', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.sm },
  tab: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: RADIUS.full, backgroundColor: COLORS.gray[200] },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.white },
  list: { padding: SPACING.lg, paddingTop: 0 },
});
