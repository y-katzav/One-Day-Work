import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import StarRating from '../../components/StarRating';
import LoadingScreen from '../../components/LoadingScreen';
import { workerAPI } from '../../api/profiles';
import { useAuthStore } from '../../store/authStore';

export default function WorkerProfileScreen() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    workerAPI.getProfile()
      .then(({ data }) => setProfile(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{profile?.name?.[0] || '?'}</Text>
        </View>
        <Text style={styles.name}>{profile?.name || 'Set up profile'}</Text>
        {profile && <StarRating rating={profile.ratingAvg} showLabel />}
      </View>

      {profile && (
        <>
          <Card>
            <Text style={styles.sectionTitle}>Stats</Text>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{profile.totalShiftsCompleted}</Text>
                <Text style={styles.statLabel}>Shifts Done</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{(profile.reliabilityScore * 100).toFixed(0)}%</Text>
                <Text style={styles.statLabel}>Reliability</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>${profile.hourlyRateMin}/hr</Text>
                <Text style={styles.statLabel}>Min Rate</Text>
              </View>
            </View>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsGrid}>
              {profile.skills?.map((ws: any) => (
                <Badge key={ws.id} label={ws.skill?.name || 'Unknown'} backgroundColor={COLORS.primaryLight} size="md" />
              ))}
              {(!profile.skills || profile.skills.length === 0) && (
                <Text style={styles.emptyText}>No skills added yet</Text>
              )}
            </View>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bio}>{profile.bio || 'No bio set'}</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Travel Radius:</Text>
              <Text style={styles.infoValue}>{profile.travelRadiusKm} km</Text>
            </View>
          </Card>
        </>
      )}

      <Button title="Sign Out" onPress={() => { Alert.alert('Sign Out', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]); }} variant="danger" style={styles.signOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg },
  profileHeader: { alignItems: 'center', marginBottom: SPACING.lg },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.sm,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: COLORS.white },
  name: { ...FONTS.h2, marginBottom: SPACING.xs },
  sectionTitle: { ...FONTS.medium, fontWeight: '700', marginBottom: SPACING.sm },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  skillsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  emptyText: { fontSize: 14, color: COLORS.textLight },
  bio: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: SPACING.sm },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.xs },
  infoLabel: { fontSize: 14, color: COLORS.textSecondary },
  infoValue: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  signOut: { marginTop: SPACING.lg },
});
