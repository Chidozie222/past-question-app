import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator, Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { progressApi, coursesApi } from '../../api';
import { Course, ProgressSummary } from '../../types';
import { Colors, FontSize, Spacing } from '../../theme';
import { Card, Chip } from '../../components/Card';

const CHART_WIDTH = Dimensions.get('window').width - Spacing['2xl'] * 2 - Spacing.md * 2 - 42;

export default function ProgressScreen() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    coursesApi.getAll().then((data) => {
      setCourses(data);
      if (data.length) setActiveCourse(data[0]);
      else setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const loadSummary = useCallback(async () => {
    if (!activeCourse) return;
    setLoading(true);
    try {
      const data = await progressApi.getSummary(activeCourse.id);
      setSummary(data);
    } catch { setSummary(null); }
    finally { setLoading(false); }
  }, [activeCourse]);

  useEffect(() => { loadSummary(); }, [loadSummary]);

  const scoreColor = (pct: number) =>
    pct >= 60 ? Colors.success : pct >= 40 ? Colors.warning : Colors.error;

  const lineData = (summary?.scores ?? []).slice(-6).map((s, i) => ({
    value: Math.round(s.percentage),
    label: String(i + 1),
    dataPointText: `${Math.round(s.percentage)}%`,
  }));

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 100 }}>
      <Text style={styles.title}>Progress</Text>
      <Text style={styles.sub}>Exam-mode results only.</Text>

      {/* Course chips */}
      <View style={styles.chips}>
        {courses.map((c) => (
          <Chip
            key={c.id} label={c.code}
            active={activeCourse?.id === c.id}
            onPress={() => setActiveCourse(c)}
          />
        ))}
      </View>

      {loading
        ? <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
        : !summary
          ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No exam results yet for {activeCourse?.code ?? 'this course'}.</Text>
              <Text style={styles.emptySub}>Complete an exam to see your stats.</Text>
            </Card>
          )
          : (
            <>
              {/* Score trend line chart */}
              <Card style={styles.chartCard}>
                <Text style={styles.cardTitle}>Score trend</Text>
                {lineData.length > 0 && (
                  <LineChart
                    data={lineData}
                    width={CHART_WIDTH}
                    height={140}
                    maxValue={100}
                    noOfSections={4}
                    color="#3B82F6"
                    thickness={3}
                    dataPointsColor="#3B82F6"
                    dataPointsRadius={4}
                    rulesColor="#E6F0E9"
                    rulesType="solid"
                    yAxisColor="transparent"
                    xAxisColor="#E6F0E9"
                    yAxisTextStyle={{ color: Colors.muted, fontSize: 10 }}
                    xAxisLabelTextStyle={{ color: Colors.muted, fontSize: 10 }}
                    yAxisLabelSuffix="%"
                    initialSpacing={16}
                    spacing={lineData.length > 1 ? Math.max(36, (CHART_WIDTH - 32) / (lineData.length - 1)) : 48}
                    hideDataPoints={false}
                    textColor={Colors.primary}
                    textFontSize={10}
                    textShiftY={-8}
                    textShiftX={-6}
                    isAnimated
                  />
                )}
              </Card>

              {/* By year */}
              <Card style={styles.yearCard}>
                <Text style={styles.cardTitle}>By year</Text>
                {summary.averageByYear.map((ay) => (
                  <View key={ay.year} style={styles.yearRow}>
                    <Text style={styles.yearLabel}>{ay.year}</Text>
                    <View style={styles.yearTrack}>
                      <View style={[styles.yearBar, {
                        width: `${ay.average}%`,
                        backgroundColor: scoreColor(ay.average),
                      }]} />
                    </View>
                    <Text style={styles.yearPct}>{Math.round(ay.average)}%</Text>
                  </View>
                ))}
              </Card>

              {/* Recent attempts */}
              <Text style={styles.sectionTitle}>Recent attempts</Text>
              {summary.scores.slice(-5).reverse().map((s, i) => (
                <Card key={i} style={styles.attemptRow}>
                  <Text style={styles.attemptLabel}>
                    {activeCourse?.code} · {s.year}
                  </Text>
                  <Text style={[styles.attemptPct, { color: scoreColor(s.percentage) }]}>
                    {Math.round(s.percentage)}%
                  </Text>
                </Card>
              ))}
            </>
          )
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing['2xl'], paddingTop: Spacing['3xl'] },
  title: { fontSize: FontSize['4xl'], fontWeight: '700', color: Colors.primary },
  sub: { fontSize: FontSize.base, color: Colors.muted, marginTop: Spacing.xs },
  chips: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md, flexWrap: 'wrap' },
  emptyCard: { marginTop: Spacing.xl, alignItems: 'center', padding: Spacing['2xl'] },
  emptyText: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  emptySub: { fontSize: FontSize.base, color: Colors.muted, marginTop: Spacing.xs },
  chartCard: { marginTop: Spacing.md, overflow: 'hidden' },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary, marginBottom: Spacing.md },
  yearCard: { marginTop: Spacing.md },
  yearRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginTop: Spacing.sm },
  yearLabel: { width: 36, fontSize: FontSize.sm, color: Colors.muted },
  yearTrack: { flex: 1, height: 10, backgroundColor: Colors.primaryBg, borderRadius: 5, overflow: 'hidden' },
  yearBar: { height: '100%', borderRadius: 5 },
  yearPct: { width: 40, fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary, textAlign: 'right' },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary, marginTop: Spacing.xl, marginBottom: Spacing.sm },
  attemptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  attemptLabel: { fontSize: FontSize.base, color: Colors.primary },
  attemptPct: { fontSize: FontSize.md, fontWeight: '700' },
});
