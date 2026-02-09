import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../constants/theme';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StarRating from '../../components/StarRating';
import LoadingScreen from '../../components/LoadingScreen';
import { businessAPI } from '../../api/profiles';
import { useAuthStore } from '../../store/authStore';

export default function BusinessProfileScreen() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    businessAPI.getProfile()
      .then(({ data }) => setProfile(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{profile?.name?.[0] || '🏪'}</Text>
        </View>
        <Text style={styles.name}>{profile?.name || 'Set up profile'}</Text>
        {profile && <StarRating rating={profile.ratingAvg} showLabel />}
        {profile?.category && <Text style={styles.category}>{profile.category.replace('_', ' ').toUpperCase()}</Text>}
      </View>

      {profile && (
        <>
          <Card>
            <Text style={styles.sectionTitle}>Business Info</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>{profile.address}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Total Shifts Posted</Text>
              <Text style={styles.infoValue}>{profile.totalShiftsPosted}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Rating</Text>
              <Text style={styles.infoValue}>{profile.ratingAvg?.toFixed(1) || 'N/A'}</Text>
            </View>
          </Card>

          {profile.description ? (
            <Card>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{profile.description}</Text>
            </Card>
          ) : null}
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
    width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.secondary,
    justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.sm,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: COLORS.white },
  name: { ...FONTS.h2, marginBottom: SPACING.xs },
  category: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, letterSpacing: 1 },
  sectionTitle: { ...FONTS.medium, fontWeight: '700', marginBottom: SPACING.sm },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.xs, borderBottomWidth: 1, borderBottomColor: COLORS.gray[100] },
  infoLabel: { fontSize: 14, color: COLORS.textSecondary },
  infoValue: { fontSize: 14, fontWeight: '600', color: COLORS.text, textAlign: 'right', flex: 1, marginLeft: SPACING.md },
  description: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  signOut: { marginTop: SPACING.lg },
});
