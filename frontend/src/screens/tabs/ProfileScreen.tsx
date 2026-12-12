import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuthStore } from '../../store/useAuthStore';
import { progressApi } from '../../api';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Card } from '../../components/Card';

export default function ProfileScreen({ navigation }: any) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [stats, setStats] = useState<{ total: number; averagePercentage: number } | null>(null);

  useEffect(() => {
    progressApi.getSummary()
      .then((s) => s && setStats({ total: s.total, averagePercentage: s.averagePercentage }))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 100 }}>
      <Text style={styles.title}>Profile</Text>

      {/* Avatar card */}
      <Card style={styles.avatarCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarIcon}>👤</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role === 'ADMIN' ? 'Admin' : 'Student'}</Text>
        </View>
      </Card>

      {/* Stats */}
      {stats && (
        <Card style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLabel}>Exams taken</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{Math.round(stats.averagePercentage)}%</Text>
            <Text style={styles.statLabel}>Average</Text>
          </View>
        </Card>
      )}

      {/* Menu items */}
      {[
        { icon: '⏱️', label: 'Exam history', onPress: () => navigation.navigate('Progress') },
        { icon: '🔒', label: 'Change password', onPress: () => navigation.navigate('ChangePassword') },
        ...(user?.role === 'ADMIN'
          ? [{ icon: '🛡️', label: 'Admin tools', badge: 'Admin only', onPress: () => {} }]
          : []),
      ].map((item) => (
        <TouchableOpacity key={item.label} style={styles.menuRow} onPress={item.onPress} activeOpacity={0.8}>
          <View style={styles.menuTile}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
          </View>
          <Text style={styles.menuLabel}>{item.label}</Text>
          {item.badge && (
            <View style={styles.badge}><Text style={styles.badgeText}>{item.badge}</Text></View>
          )}
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      ))}

      {/* Logout */}
      <TouchableOpacity style={[styles.menuRow, styles.logoutRow]} onPress={handleLogout} activeOpacity={0.8}>
        <View style={[styles.menuTile, { backgroundColor: '#FEE2E2' }]}>
          <Text style={styles.menuIcon}>🚪</Text>
        </View>
        <Text style={[styles.menuLabel, { color: Colors.error }]}>Log out</Text>
        <Text style={[styles.chevron, { color: Colors.error }]}>›</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing['2xl'], paddingTop: Spacing['3xl'] },
  title: { fontSize: FontSize['4xl'], fontWeight: '700', color: Colors.primary, marginBottom: Spacing.md },
  avatarCard: { alignItems: 'center', paddingVertical: Spacing['2xl'] },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primaryBg, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  avatarIcon: { fontSize: 32 },
  name: { fontSize: FontSize['2xl'], fontWeight: '700', color: Colors.primary },
  email: { fontSize: FontSize.base, color: Colors.muted, marginTop: 2 },
  roleBadge: { marginTop: Spacing.sm, borderWidth: 1, borderColor: Colors.borderLight, borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: 4 },
  roleText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.primary },
  statsCard: { flexDirection: 'row', marginTop: Spacing.md, justifyContent: 'space-around', alignItems: 'center' },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: FontSize['3xl'], fontWeight: '700', color: Colors.primary },
  statLabel: { fontSize: FontSize.sm, color: Colors.muted, marginTop: 2 },
  divider: { width: 1, height: 40, backgroundColor: Colors.border },
  menuRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.lg, padding: Spacing.md, marginTop: Spacing.sm,
  },
  logoutRow: {},
  menuTile: { width: 44, height: 44, borderRadius: Radius.md, backgroundColor: Colors.primaryBg, alignItems: 'center', justifyContent: 'center' },
  menuIcon: { fontSize: 20 },
  menuLabel: { flex: 1, fontSize: FontSize.md, fontWeight: '600', color: Colors.primary },
  badge: { backgroundColor: Colors.infoBg, borderRadius: Radius.full, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  badgeText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.info },
  chevron: { fontSize: 22, color: Colors.muted },
});
