import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { attemptsApi } from '../../api';
import { AttemptResult } from '../../types';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';

export default function ResultScreen({ route, navigation }: any) {
  const { attemptId, title } = route.params;
  const [status, setStatus] = useState<'MARKING' | 'DONE'>('MARKING');
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const s = await attemptsApi.getStatus(attemptId);
        if (s.status === 'DONE') {
          const r = await attemptsApi.getResult(attemptId);
          setResult(r);
          setStatus('DONE');
          return;
        }
      } catch {}
      timer = setTimeout(poll, 2500);
    };
    poll();
    return () => clearTimeout(timer);
  }, [attemptId]);

  if (status === 'MARKING' || !result) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.markingTitle}>Marking in progress...</Text>
        <Text style={styles.markingSub}>Checking your answers and grading theory questions.</Text>
      </View>
    );
  }

  const objAnswers = result.answers.filter((a) => a.type === 'OBJECTIVE');
  const theoryAnswers = result.answers.filter((a) => a.type === 'THEORY');
  const objScore = objAnswers.reduce((s, a) => s + a.marksAwarded, 0);
  const objTotal = objAnswers.reduce((s, a) => s + a.maxMarks, 0);
  const theoryScore = theoryAnswers.reduce((s, a) => s + a.marksAwarded, 0);
  const theoryTotal = theoryAnswers.reduce((s, a) => s + a.maxMarks, 0);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSub}>Exam result</Text>
        </View>

        {/* Big score card */}
        <View style={styles.scoreCard}>
          <View style={styles.completeBadge}>
            <Text style={styles.completeText}>EXAM COMPLETE</Text>
          </View>
          <Text style={styles.pct}>{Math.round(result.percentage)}%</Text>
          <Text style={styles.marks}>{result.score} of {result.totalMarks} marks</Text>
        </View>

        {/* Breakdown */}
        <Card style={styles.breakdown}>
          {objTotal > 0 && (
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Objective</Text>
              <Text style={styles.breakdownVal}>{objScore} / {objTotal}</Text>
            </View>
          )}
          {theoryTotal > 0 && (
            <View style={styles.breakdownRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.breakdownLabel}>Theory</Text>
                <View style={styles.aiBadge}><Text style={styles.aiBadgeText}>AI-estimated</Text></View>
              </View>
              <Text style={styles.breakdownVal}>{theoryScore} / {theoryTotal}</Text>
            </View>
          )}
        </Card>

        {/* Feedback items */}
        {(showAll ? result.answers : theoryAnswers.slice(0, 1)).map((a, i) => (
          <Card key={a.questionId} style={styles.feedbackCard}>
            <Text style={styles.qMeta}>
              Q{i + 1} · {a.type === 'THEORY' ? 'Theory' : 'Objective'} · {a.marksAwarded} / {a.maxMarks}
            </Text>
            {a.aiFeedback && <Text style={styles.qFeedback}>{a.aiFeedback}</Text>}
          </Card>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={showAll ? 'Hide details' : 'Review all answers'}
          onPress={() => setShowAll(!showAll)}
        />
        <Button
          title="Back to home"
          variant="outline"
          onPress={() => navigation.popToTop()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing['2xl'], paddingTop: Spacing['3xl'] },
  markingTitle: { fontSize: FontSize['2xl'], fontWeight: '700', color: Colors.primary, marginTop: Spacing.xl },
  markingSub: { fontSize: FontSize.base, color: Colors.muted, marginTop: Spacing.xs, textAlign: 'center' },
  header: { alignItems: 'center' },
  headerTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  headerSub: { fontSize: FontSize.sm, color: Colors.muted },
  scoreCard: {
    marginTop: Spacing.xl, backgroundColor: Colors.primary, borderRadius: Radius.xxl,
    paddingVertical: Spacing['3xl'], paddingHorizontal: Spacing['2xl'], alignItems: 'center',
  },
  completeBadge: { backgroundColor: '#2A6B43', borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 6 },
  completeText: { color: Colors.white, fontSize: FontSize.sm, fontWeight: '600' },
  pct: { fontSize: 64, fontWeight: '700', color: Colors.white, marginTop: Spacing.md },
  marks: { fontSize: FontSize.md, color: '#BFE5CB' },
  breakdown: { marginTop: Spacing.md, gap: Spacing.md },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  breakdownLabel: { fontSize: FontSize.md, color: Colors.primary },
  breakdownVal: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  aiBadge: { backgroundColor: Colors.infoBg, borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  aiBadgeText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.info },
  feedbackCard: { marginTop: Spacing.md },
  qMeta: { fontSize: FontSize.base, fontWeight: '700', color: Colors.primary },
  qFeedback: { marginTop: 6, fontSize: FontSize.base, color: Colors.primary, lineHeight: 20 },
  footer: { position: 'absolute', left: Spacing['2xl'], right: Spacing['2xl'], bottom: Spacing['2xl'], gap: Spacing.sm },
});
