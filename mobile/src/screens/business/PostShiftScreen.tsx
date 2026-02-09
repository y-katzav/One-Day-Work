import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { COLORS, SPACING, FONTS } from '../../constants/theme';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { shiftsAPI } from '../../api/shifts';

export default function PostShiftScreen({ navigation }: { navigation: any }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [address, setAddress] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePost = async () => {
    if (!title.trim() || !hourlyRate || !address.trim()) {
      Alert.alert('Missing Fields', 'Please fill in title, rate, and address.');
      return;
    }

    setLoading(true);
    try {
      const start = startTime || new Date(Date.now() + 3600000).toISOString();
      const end = endTime || new Date(Date.now() + 3600000 * 9).toISOString();

      await shiftsAPI.create({
        title: title.trim(),
        description: description.trim(),
        hourlyRate: parseFloat(hourlyRate),
        address: address.trim(),
        latitude: 40.7128 + (Math.random() - 0.5) * 0.02,
        longitude: -74.006 + (Math.random() - 0.5) * 0.02,
        startTime: start,
        endTime: end,
        urgencyLevel: 'medium',
      });
      Alert.alert('Shift Posted!', 'Your shift has been posted and workers will be notified.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to post shift');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Post a Shift</Text>
        <Text style={styles.subtitle}>Fill the position in minutes, not days.</Text>

        <View style={styles.form}>
          <Input label="Job Title" placeholder="e.g., Baker Assistant, Barista, Cashier" value={title} onChangeText={setTitle} />
          <Input label="Description" placeholder="Describe the work, requirements..." value={description}
            onChangeText={setDescription} multiline numberOfLines={3} style={{ height: 80, textAlignVertical: 'top' }} />
          <Input label="Hourly Rate ($)" placeholder="e.g., 20" value={hourlyRate}
            onChangeText={setHourlyRate} keyboardType="numeric" />
          <Input label="Address" placeholder="Street address of the workplace" value={address} onChangeText={setAddress} />
          <Input label="Start Time (ISO)" placeholder="e.g., 2024-01-15T06:00:00Z" value={startTime} onChangeText={setStartTime} />
          <Input label="End Time (ISO)" placeholder="e.g., 2024-01-15T14:00:00Z" value={endTime} onChangeText={setEndTime} />

          <Button title="Post Shift" onPress={handlePost} loading={loading} size="lg" style={styles.postBtn} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { flexGrow: 1, padding: SPACING.lg },
  title: { ...FONTS.h2, marginBottom: SPACING.xs },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  form: { gap: SPACING.xs },
  postBtn: { marginTop: SPACING.md },
});
