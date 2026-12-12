import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Colors, FontSize, Spacing } from '../../theme';

export default function RegisterScreen({ navigation }: any) {
  const register = useAuthStore((s) => s.register);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.includes('@') || password.length < 6) {
      Alert.alert('Invalid input', 'Please fill all fields correctly');
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (err: any) {
      Alert.alert('Registration failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Join thousands of students preparing smarter.</Text>

        <View style={styles.form}>
          <Input label="Full name" placeholder="Ada Okafor" value={name} onChangeText={setName} />
          <Input
            label="Email" placeholder="you@example.com"
            keyboardType="email-address" autoCapitalize="none"
            value={email} onChangeText={setEmail}
            containerStyle={{ marginTop: Spacing.md }}
          />
          <Input
            label="Password" placeholder="At least 6 characters"
            secureTextEntry value={password} onChangeText={setPassword}
            containerStyle={{ marginTop: Spacing.md }}
          />
          <Button title="Create account" onPress={handleRegister} loading={loading} style={styles.btn} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, padding: Spacing['2xl'], justifyContent: 'center' },
  title: { fontSize: FontSize['4xl'], fontWeight: '700', color: Colors.primary },
  subtitle: { fontSize: FontSize.base, color: Colors.muted, marginTop: Spacing.xs, marginBottom: Spacing['3xl'] },
  form: { gap: Spacing.sm },
  btn: { marginTop: Spacing.lg },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing['2xl'] },
  footerText: { color: Colors.muted, fontSize: FontSize.base },
  link: { color: Colors.primary, fontWeight: '600', fontSize: FontSize.base },
});
