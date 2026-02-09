import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, FONTS } from '../../constants/theme';
import ShiftCard from '../../components/ShiftCard';
import EmptyState from '../../components/EmptyState';
import LoadingScreen from '../../components/LoadingScreen';
import { shiftsAPI } from '../../api/shifts';

interface ShiftFeedScreenProps {
  navigation: any;
}

export default function ShiftFeedScreen({ navigation }: ShiftFeedScreenProps) {
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const fetchNearbyShifts = useCallback(async () => {
    try {
      // Default to NYC coordinates for demo
      const { data } = await shiftsAPI.getNearby({ latitude: 40.7128, longitude: -74.006, radiusKm: 25 });
      setShifts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch shifts:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchNearbyShifts(); }, [fetchNearbyShifts]);

  const onRefresh = () => { setRefreshing(true); fetchNearbyShifts(); };

  if (loading) return <LoadingScreen message="Finding shifts near you..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Available Shifts</Text>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.toggleBtn, viewMode === 'list' && styles.toggleActive]}
            onPress={() => setViewMode('list')}
          >
            <Text style={[styles.toggleText, viewMode === 'list' && styles.toggleTextActive]}>List</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, viewMode === 'map' && styles.toggleActive]}
            onPress={() => setViewMode('map')}
          >
            <Text style={[styles.toggleText, viewMode === 'map' && styles.toggleTextActive]}>Map</Text>
          </TouchableOpacity>
        </View>
      </View>

      {shifts.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No Shifts Nearby"
          message="There are no open shifts in your area right now. Check back soon!"
        />
      ) : (
        <FlatList
          data={shifts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ShiftCard
              shift={item}
              showDistance
              distance={item.distance_km}
              onPress={() => navigation.navigate('ShiftDetail', { shiftId: item.id })}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.sm,
  },
  title: { ...FONTS.h2 },
  viewToggle: { flexDirection: 'row', backgroundColor: COLORS.gray[200], borderRadius: 8, overflow: 'hidden' },
  toggleBtn: { paddingVertical: 6, paddingHorizontal: 14 },
  toggleActive: { backgroundColor: COLORS.primary, borderRadius: 8 },
  toggleText: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  toggleTextActive: { color: COLORS.white },
  list: { padding: SPACING.lg, paddingTop: SPACING.sm },
});
