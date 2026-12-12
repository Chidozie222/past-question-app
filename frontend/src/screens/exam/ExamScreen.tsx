import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { attemptsApi } from '../../api';
import { Question } from '../../types';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Button } from '../../components/Button';

export default function ExamScreen({ route, navigation }: any) {
  const { attemptId, endTime, title } = route.params;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    endTime ? Math.max(0, Math.floor((new Date(endTime).getTime() - Date.now()) / 1000)) : 3600,
  );
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    attemptsApi.getQuestions(attemptId)
      .then(setQuestions)
      .catch((e) => Alert.alert('Error', e.message))
      .finally(() => setLoading(false));
  }, [attemptId]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current!);
          handleSubmit(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    // Autosave to backend
    attemptsApi.saveAnswer(attemptId, questionId, value).catch(() => {});
  };

  const handleSubmit = async (auto = false) => {
    if (!auto) {
      Alert.alert('Submit exam?', 'You cannot change answers after submitting.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Submit', onPress: () => doSubmit() },
      ]);
    } else {
      doSubmit();
    }
  };

  const doSubmit = async () => {
    setSubmitting(true);
    try {
      await attemptsApi.submit(attemptId);
      navigation.replace('Result', { attemptId, title });
    } catch (err: any) {
      Alert.alert('Error', err.message);
      setSubmitting(false);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;
  const q = questions[index];
  if (!q) return null;

  return (
    <View style={styles.root}>
      {/* Header with timer */}
      <View style={styles.header}>
        <View style={{ width: 96 }} />
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSub}>Exam mode</Text>
        </View>
        <View style={styles.timerPill}>
          <Text style={styles.timerText}>⏱ {formatTime(secondsLeft)}</Text>
        </View>
      </View>

      {/* Question number strip */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={{ gap: 6 }}>
        {questions.map((item, i) => {
          const isCurrent = i === index;
          const isAnswered = !!answers[item.id];
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => setIndex(i)}
              style={[
                styles.qNum,
                isAnswered && !isCurrent && styles.qNumDone,
                isCurrent && styles.qNumCurrent,
              ]}
            >
              <Text style={[
                styles.qNumText,
                isAnswered && !isCurrent && { color: Colors.white },
                isCurrent && { color: Colors.info },
              ]}>
                {i + 1}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingBottom: 150 }}>
        <Text style={styles.meta}>
          Question {index + 1} of {questions.length} · {q.type === 'OBJECTIVE' ? 'Objective' : 'Theory'} · {q.marks} marks
        </Text>
        <Text style={styles.qText}>{q.text}</Text>

        {q.type === 'OBJECTIVE' ? (
          <View style={styles.options}>
            {q.options.map((opt) => {
              const letter = opt.charAt(0).toUpperCase();
              const isSelected = answers[q.id] === letter;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.opt, isSelected && styles.optSelected]}
                  onPress={() => handleAnswer(q.id, letter)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.optLetter, isSelected && { backgroundColor: Colors.primary }]}>
                    <Text style={[styles.optLetterText, isSelected && { color: Colors.white }]}>{letter}</Text>
                  </View>
                  <Text style={styles.optText}>{opt.slice(3)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={{ marginTop: Spacing.lg }}>
            <TextInput
              style={styles.textarea}
              multiline
              placeholder="Write your answer..."
              placeholderTextColor={Colors.muted}
              value={answers[q.id] || ''}
              onChangeText={(text) => handleAnswer(q.id, text)}
            />
            <Text style={styles.autosaveNote}>Answers save automatically. No feedback until you submit.</Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom nav + submit */}
      <View style={styles.footer}>
        <View style={styles.navRow}>
          <Button title="Previous" variant="outline" onPress={() => setIndex(Math.max(0, index - 1))} disabled={index === 0} style={{ flex: 1 }} />
          <Button title="Next" onPress={() => setIndex(Math.min(questions.length - 1, index + 1))} disabled={index === questions.length - 1} style={{ flex: 1 }} />
        </View>
        <Button
          title="Submit exam"
          variant="outline"
          loading={submitting}
          onPress={() => handleSubmit(false)}
          style={{ borderColor: '#3B82F6' }}
          textStyle={{ color: Colors.info }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing['2xl'], paddingTop: Spacing['3xl'] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  headerSub: { fontSize: FontSize.sm, color: Colors.muted },
  timerPill: { backgroundColor: Colors.infoBg, borderRadius: Radius.full, paddingHorizontal: 14, paddingVertical: 8 },
  timerText: { color: Colors.info, fontWeight: '700', fontSize: FontSize.md },
  strip: { marginTop: Spacing.md, maxHeight: 36 },
  qNum: {
    width: 30, height: 30, borderRadius: 9, borderWidth: 1, borderColor: Colors.borderLight,
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center',
  },
  qNumDone: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  qNumCurrent: { borderWidth: 2, borderColor: '#3B82F6', backgroundColor: Colors.infoBg },
  qNumText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.primary },
  meta: { marginTop: Spacing.xl, fontSize: FontSize.sm, color: Colors.muted },
  qText: { marginTop: 6, fontSize: FontSize.xl, fontWeight: '600', color: Colors.primary, lineHeight: 26 },
  options: { gap: Spacing.sm, marginTop: Spacing.lg },
  opt: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md,
    borderWidth: 1.5, borderColor: Colors.borderLight, backgroundColor: Colors.white, borderRadius: Radius.md,
  },
  optSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryBg },
  optLetter: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#F0F7F2', alignItems: 'center', justifyContent: 'center' },
  optLetterText: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary },
  optText: { flex: 1, fontSize: FontSize.lg, color: Colors.primary },
  textarea: {
    height: 190, borderWidth: 1, borderColor: Colors.borderLight, borderRadius: Radius.md,
    backgroundColor: Colors.white, padding: Spacing.md, fontSize: FontSize.md, color: Colors.primary, textAlignVertical: 'top',
  },
  autosaveNote: { marginTop: Spacing.sm, fontSize: FontSize.sm, color: Colors.muted },
  footer: { position: 'absolute', left: Spacing['2xl'], right: Spacing['2xl'], bottom: Spacing['2xl'], gap: Spacing.sm },
  navRow: { flexDirection: 'row', gap: Spacing.sm },
});
