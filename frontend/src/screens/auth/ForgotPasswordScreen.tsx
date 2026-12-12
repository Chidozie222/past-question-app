import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { authApi } from '../../api';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Colors, FontSize, Spacing } from '../../theme';

export default function ForgotPasswordScreen({ navigation }: any) {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const sendCode = async () => {
    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim());
      setStep('code');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (code.length !== 6 || newPassword.length < 6) {
      Alert.alert('Invalid input', 'Enter the 6-digit code and a new password of at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword(code, newPassword);
      Alert.alert('Success', 'Password reset. Please sign in.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      {step === 'email' ? (
        <>
          <Text style={styles.title}>Forgot password?</Text>
          <Text style={styles.subtitle}>We'll email you a 6-digit code.</Text>
          <Input
            label="Email" placeholder="you@example.com"
            keyboardType="email-address" autoCapitalize="none"
            value={email} onChangeText={setEmail}
            containerStyle={{ marginTop: Spacing.xl }}
          />
          <Button title="Send code" onPress={sendCode} loading={loading} style={styles.btn} />
        </>
      ) : (
        <>
          <Text style={styles.title}>Enter reset code</Text>
          <Text style={styles.subtitle}>Check your email for the 6-digit code.</Text>
          <Input
            label="Code" placeholder="123456" keyboardType="number-pad"
            maxLength={6} value={code} onChangeText={setCode}
            containerStyle={{ marginTop: Spacing.xl }}
          />
          <Input
            label="New password" placeholder="At least 6 characters"
            secureTextEntry value={newPassword} onChangeText={setNewPassword}
            containerStyle={{ marginTop: Spacing.md }}
          />
          <Button title="Reset password" onPress={resetPassword} loading={loading} style={styles.btn} />
        </>
      )}
      <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.back}>
        <Text style={styles.link}>Back to sign in</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, padding: Spacing['2xl'], justifyContent: 'center' },
  title: { fontSize: FontSize['4xl'], fontWeight: '700', color: Colors.primary },
  subtitle: { fontSize: FontSize.base, color: Colors.muted, marginTop: Spacing.xs },
  btn: { marginTop: Spacing.lg },
  back: { marginTop: Spacing.xl, alignItems: 'center' },
  link: { color: Colors.primary, fontWeight: '600' },
});
