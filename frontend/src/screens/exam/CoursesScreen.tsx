import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { coursesApi, attemptsApi } from '../../api';
import { Course, Paper, AttemptMode } from '../../types';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Card';

export default function CoursesScreen({ route, navigation }: any) {
  const mode: AttemptMode = route.params?.mode || 'STUDY';
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    coursesApi.getAll()
      .then((data) => {
        setCourses(data);
        if (data.length) selectCourse(data[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectCourse = async (course: Course) => {
    if (selectedCourse?.id === course.id) {
      setSelectedCourse(null);
      setSelectedPaper(null);
      return;
    }
    setSelectedCourse(course);
    setSelectedPaper(null);
    const p = await coursesApi.getPapers(course.id);
    setPapers(p);
    if (p.length) setSelectedPaper(p[0]);
  };

  const handleStart = async () => {
    if (!selectedCourse || !selectedPaper) return;
    setStarting(true);
    try {
      const { attemptId, endTime } = await attemptsApi.start(selectedPaper.id, mode);
      const screen = mode === 'STUDY' ? 'Study' : 'Exam';
      navigation.navigate(screen, {
        attemptId,
        endTime,
        title: `${selectedCourse.code} · ${selectedPaper.year}`,
      });
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setStarting(false);
    }
  };

  const filtered = courses.filter((c) =>
    `${c.code} ${c.title}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Courses</Text>
          <Text style={styles.sub}>{mode === 'STUDY' ? 'Study mode' : 'Exam mode'}</Text>
        </View>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search courses"
        placeholderTextColor={Colors.muted}
        value={search}
        onChangeText={setSearch}
      />

      {loading
        ? <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
        : (
          <FlatList
            data={filtered}
            keyExtractor={(c) => c.id}
            contentContainerStyle={{ paddingBottom: 120 }}
            renderItem={({ item: c }) => {
              const isSelected = selectedCourse?.id === c.id;
              return (
                <View style={[styles.card, isSelected && styles.cardSelected]}>
                  <TouchableOpacity style={styles.cardHeader} onPress={() => selectCourse(c)}>
                    <View style={styles.tile}><Text style={{ fontSize: 20 }}>📖</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.code}>{c.code}</Text>
                      <Text style={styles.courseTitle}>
                        {c.title} · {c._count?.papers ?? 0} papers
                      </Text>
                    </View>
                    {!isSelected && <Text style={styles.chevron}>›</Text>}
                  </TouchableOpacity>

                  {isSelected && (
                    <View style={styles.yearBox}>
                      <Text style={styles.yearLabel}>Select a year</Text>
                      <View style={styles.yearChips}>
                        {papers.map((p) => (
                          <Chip
                            key={p.id}
                            label={String(p.year)}
                            active={selectedPaper?.id === p.id}
                            onPress={() => setSelectedPaper(p)}
                          />
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              );
            }}
          />
        )
      }

      {selectedCourse && selectedPaper && (
        <View style={styles.footer}>
          <Button
            title={`Start ${mode === 'STUDY' ? 'study' : 'exam'} mode · ${selectedCourse.code} ${selectedPaper.year}`}
            onPress={handleStart}
            loading={starting}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing['2xl'], paddingTop: Spacing['3xl'] },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  backBtn: {
    width: 40, height: 40, borderRadius: Radius.md,
    backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: { fontSize: 24, color: Colors.primary, marginTop: -2 },
  title: { fontSize: FontSize['3xl'], fontWeight: '700', color: Colors.primary },
  sub: { fontSize: FontSize.sm, color: Colors.muted },
  search: {
    marginTop: Spacing.md, marginBottom: Spacing.md, height: 48,
    borderWidth: 1, borderColor: Colors.borderLight, borderRadius: Radius.md,
    paddingHorizontal: Spacing.md, backgroundColor: Colors.white,
    color: Colors.primary, fontSize: FontSize.md,
  },
  card: {
    backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm,
  },
  cardSelected: { borderColor: Colors.primary, borderWidth: 1.5 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  tile: { width: 44, height: 44, borderRadius: Radius.md, backgroundColor: Colors.primaryBg, alignItems: 'center', justifyContent: 'center' },
  code: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  courseTitle: { fontSize: FontSize.sm, color: Colors.muted, marginTop: 2 },
  chevron: { fontSize: 22, color: Colors.muted },
  yearBox: { marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
  yearLabel: { fontSize: FontSize.sm, color: Colors.muted, marginBottom: Spacing.sm },
  yearChips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  footer: { position: 'absolute', left: Spacing['2xl'], right: Spacing['2xl'], bottom: Spacing['2xl'] },
});
