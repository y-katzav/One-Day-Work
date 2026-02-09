import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../constants/theme';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { authAPI } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

interface RegisterScreenProps {
  navigation: any;
}

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [userType, setUserType] = useState<'business' | 'worker'>('worker');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const login = useAuthStore((s) => s.login);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!phone.trim()) e.phone = 'Phone number is required';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await authAPI.register({
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        type: userType,
      });
      login(data.user, data.accessToken, data.refreshToken);
    } catch (err: any) {
      Alert.alert('Registration Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join ShiftFill today</Text>
        </View>

        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[styles.typeBtn, userType === 'worker' && styles.typeBtnActive]}
            onPress={() => setUserType('worker')}
          >
            <Text style={styles.typeEmoji}>👷</Text>
            <Text style={[styles.typeLabel, userType === 'worker' && styles.typeLabelActive]}>I'm a Worker</Text>
            <Text style={styles.typeDesc}>Find shifts near me</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeBtn, userType === 'business' && styles.typeBtnActive]}
            onPress={() => setUserType('business')}
          >
            <Text style={styles.typeEmoji}>🏪</Text>
            <Text style={[styles.typeLabel, userType === 'business' && styles.typeBtnActive && styles.typeLabelActive]}>I'm a Business</Text>
            <Text style={styles.typeDesc}>Post shifts & hire</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Input label="Email" placeholder="you@example.com" value={email} onChangeText={setEmail}
            keyboardType="email-address" autoCapitalize="none" error={errors.email} />
          <Input label="Phone" placeholder="+1234567890" value={phone} onChangeText={setPhone}
            keyboardType="phone-pad" error={errors.phone} />
          <Input label="Password" placeholder="Min. 6 characters" value={password}
            onChangeText={setPassword} secureTextEntry error={errors.password} />
          <Input label="Confirm Password" placeholder="Re-enter password" value={confirmPassword}
            onChangeText={setConfirmPassword} secureTextEntry error={errors.confirmPassword} />
          <Button title="Create Account" onPress={handleRegister} loading={loading} size="lg" />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Button title="Sign In" onPress={() => navigation.goBack()} variant="outline" size="md" style={{ width: '100%' }} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { flexGrow: 1, padding: SPACING.lg },
  header: { marginTop: SPACING.lg, marginBottom: SPACING.lg },
  title: { ...FONTS.h1, marginBottom: SPACING.xs },
  subtitle: { fontSize: 16, color: COLORS.textSecondary },
  typeSelector: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
  typeBtn: {
    flex: 1, padding: SPACING.md, borderRadius: RADIUS.lg,
    borderWidth: 2, borderColor: COLORS.border, alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  typeBtnActive: { borderColor: COLORS.primary, backgroundColor: '#EFF6FF' },
  typeEmoji: { fontSize: 32, marginBottom: SPACING.xs },
  typeLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 2 },
  typeLabelActive: { color: COLORS.primary },
  typeDesc: { fontSize: 11, color: COLORS.textSecondary },
  form: { gap: SPACING.xs },
  footer: { marginTop: SPACING.lg, paddingTop: SPACING.lg, alignItems: 'center' },
  footerText: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.sm },
});
