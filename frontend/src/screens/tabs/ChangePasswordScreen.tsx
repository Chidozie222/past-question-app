import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { usersApi } from '../../api';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Colors, FontSize, Spacing } from '../../theme';

export default function ChangePasswordScreen({ navigation }: any) {
  const [current, setCurrent] = useState('');
  const [nextPw, setNextPw] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!current || nextPw.length < 6) {
      Alert.alert('Invalid input', 'New password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await usersApi.changePassword(current, nextPw);
      Alert.alert('Done', 'Password updated', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Change password</Text>
      <Input label="Current password" secureTextEntry value={current} onChangeText={setCurrent} containerStyle={{ marginTop: Spacing.xl }} />
      <Input label="New password" secureTextEntry value={nextPw} onChangeText={setNextPw} containerStyle={{ marginTop: Spacing.md }} />
      <Button title="Save password" onPress={handleSave} loading={loading} style={{ marginTop: Spacing.xl }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, padding: Spacing['2xl'], paddingTop: Spacing['3xl'] },
  title: { fontSize: FontSize['3xl'], fontWeight: '700', color: Colors.primary },
});
