import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../store/useAuthStore';
import { Colors, FontSize, Spacing, Radius } from '../../theme';

export default function HomeScreen({ navigation }: any) {
  const user = useAuthStore((s) => s.user);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome back</Text>
          <Text style={styles.heading}>Let's get exam-ready.</Text>
        </View>
        <TouchableOpacity
          style={styles.avatarBtn}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.avatarIcon}>👤</Text>
        </TouchableOpacity>
      </View>

      {/* Hero banner */}
      <View style={styles.banner}>
        <View style={styles.bannerBadge}>
          <View style={styles.dot} />
          <Text style={styles.bannerBadgeText}>MAKE TODAY COUNT</Text>
        </View>
        <Text style={styles.bannerTitle}>Small steps.{'\n'}Stronger results.</Text>
        <Text style={styles.bannerSub}>Build confidence, one question at a time.</Text>
      </View>

      {/* Mode selection */}
      <Text style={styles.sectionTitle}>Your pace. Your practice.</Text>
      <Text style={styles.sectionSub}>Choose how you want to prepare.</Text>

      <TouchableOpacity
        style={styles.modeCard}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Courses', { mode: 'STUDY' })}
      >
        <View style={styles.modeLeft}>
          <View style={[styles.modeIcon, { backgroundColor: Colors.primaryBg }]}>
            <Text style={styles.modeIconText}>📖</Text>
          </View>
          <View style={styles.modeInfo}>
            <Text style={styles.modeTitle}>Study mode</Text>
            <Text style={styles.modeSub}>Learn at your own pace.</Text>
            <View style={styles.chip}><Text style={styles.chipText}>Instant feedback</Text></View>
          </View>
        </View>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.modeCard, { marginTop: Spacing.sm }]}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Courses', { mode: 'EXAM' })}
      >
        <View style={styles.modeLeft}>
          <View style={[styles.modeIcon, { backgroundColor: Colors.infoBg }]}>
            <Text style={styles.modeIconText}>⏱️</Text>
          </View>
          <View style={styles.modeInfo}>
            <Text style={styles.modeTitle}>Exam mode</Text>
            <Text style={styles.modeSub}>Put your preparation to the test.</Text>
            <View style={[styles.chip, { backgroundColor: Colors.infoBg, borderColor: '#BFDBFE' }]}>
              <Text style={[styles.chipText, { color: Colors.info }]}>Timed practice</Text>
            </View>
          </View>
        </View>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      {/* Footer nudge */}
      <View style={styles.nudge}>
        <View style={styles.nudgeBar} />
        <View>
          <Text style={styles.nudgeTitle}>Progress, not perfection.</Text>
          <Text style={styles.nudgeSub}>A few questions today can make a difference.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing['2xl'], paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  welcome: { fontSize: FontSize.base, color: Colors.muted },
  heading: { fontSize: FontSize['4xl'], fontWeight: '700', color: Colors.primary },
  avatarBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.primaryBg, alignItems: 'center', justifyContent: 'center',
  },
  avatarIcon: { fontSize: 18 },
  banner: {
    backgroundColor: Colors.primary, borderRadius: Radius.xxl,
    padding: Spacing['2xl'], marginTop: Spacing.xl,
  },
  bannerBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: Spacing.md },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.primaryLight },
  bannerBadgeText: { color: '#BFE5CB', fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1 },
  bannerTitle: { fontSize: FontSize['3xl'], fontWeight: '700', color: Colors.white, lineHeight: 36 },
  bannerSub: { color: '#BFE5CB', fontSize: FontSize.base, marginTop: Spacing.sm },
  sectionTitle: { fontSize: FontSize['2xl'], fontWeight: '700', color: Colors.primary, marginTop: Spacing['2xl'] },
  sectionSub: { fontSize: FontSize.base, color: Colors.muted, marginTop: Spacing.xs, marginBottom: Spacing.md },
  modeCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white, borderWidth: 1,
    borderColor: Colors.border, borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  modeLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  modeIcon: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  modeIconText: { fontSize: 22 },
  modeInfo: { flex: 1, gap: Spacing.xs },
  modeTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  modeSub: { fontSize: FontSize.sm, color: Colors.muted },
  chip: {
    alignSelf: 'flex-start', borderWidth: 1, borderColor: Colors.borderLight,
    backgroundColor: Colors.white, borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, paddingVertical: 4,
  },
  chipText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.primary },
  arrow: { fontSize: 18, color: Colors.muted },
  nudge: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center', marginTop: Spacing['2xl'] },
  nudgeBar: { width: 4, height: 40, backgroundColor: Colors.primaryLight, borderRadius: 2 },
  nudgeTitle: { fontSize: FontSize.base, fontWeight: '700', color: Colors.primary },
  nudgeSub: { fontSize: FontSize.sm, color: Colors.muted },
});
