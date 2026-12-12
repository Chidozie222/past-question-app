import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { attemptsApi } from '../../api';
import { Question } from '../../types';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Button } from '../../components/Button';

export default function StudyScreen({ route, navigation }: any) {
  const { attemptId, title } = route.params;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string>('');
  const [theoryText, setTheoryText] = useState('');
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect?: boolean;
    correctOption?: string;
    explanation?: string;
    modelAnswer?: string;
    aiFeedback?: string;
  } | null>(null);

  useEffect(() => {
    attemptsApi.getQuestions(attemptId)
      .then(setQuestions)
      .catch((e) => Alert.alert('Error', e.message))
      .finally(() => setLoading(false));
  }, [attemptId]);

  const q = questions[index];

  const handleSelectOption = async (optLetter: string) => {
    if (feedback) return;
    setSelected(optLetter);
    setChecking(true);
    try {
      const res = await attemptsApi.checkAnswer(attemptId, q.id, optLetter);
      setFeedback(res);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setChecking(false);
    }
  };

  const handleCheckTheory = async () => {
    if (!theoryText.trim()) return;
    setChecking(true);
    try {
      const res = await attemptsApi.checkAnswer(attemptId, q.id, theoryText);
      setFeedback(res);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setChecking(false);
    }
  };

  const goTo = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= questions.length) return;
    setIndex(nextIdx);
    setSelected('');
    setTheoryText('');
    setFeedback(null);
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />;
  if (!q) return null;

  const progress = ((index + 1) / questions.length) * 100;

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSub}>Study mode</Text>
        </View>
        <Text style={styles.counter}>{index + 1}/{questions.length}</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        <Text style={styles.qText}>{q.text}</Text>

        {q.type === 'OBJECTIVE' ? (
          <View style={styles.options}>
            {q.options.map((opt) => {
              const letter = opt.charAt(0).toUpperCase();
              const isSelected = selected === letter;
              const isCorrect = feedback?.correctOption?.toUpperCase() === letter;
              const isWrong = feedback && isSelected && !feedback.isCorrect;

              return (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.opt,
                    isCorrect && styles.optCorrect,
                    isWrong && styles.optWrong,
                  ]}
                  onPress={() => handleSelectOption(letter)}
                  activeOpacity={0.8}
                >
                  <View style={styles.optLetter}>
                    <Text style={styles.optLetterText}>{letter}</Text>
                  </View>
                  <Text style={styles.optText}>{opt.slice(3)}</Text>
                  {isCorrect && <Text style={styles.correctBadge}>✓ Correct</Text>}
                  {isWrong && <Text style={styles.wrongBadge}>✗ Your answer</Text>}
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
              value={theoryText}
              onChangeText={setTheoryText}
            />
            {!feedback && (
              <Button
                title="Check answer"
                onPress={handleCheckTheory}
                loading={checking}
                style={{ marginTop: Spacing.md }}
              />
            )}
          </View>
        )}

        {/* Explanation / AI Feedback */}
        {feedback && (
          <View style={styles.feedbackBox}>
            {feedback.explanation && (
              <>
                <Text style={styles.feedbackTitle}>Why {feedback.correctOption}?</Text>
                <Text style={styles.feedbackBody}>{feedback.explanation}</Text>
              </>
            )}
            {feedback.modelAnswer && (
              <>
                <Text style={styles.feedbackTitle}>Model answer</Text>
                <Text style={styles.feedbackBody}>{feedback.modelAnswer}</Text>
              </>
            )}
            {feedback.aiFeedback && (
              <>
                <Text style={[styles.feedbackTitle, { marginTop: Spacing.sm }]}>AI feedback</Text>
                <Text style={styles.feedbackBody}>{feedback.aiFeedback}</Text>
              </>
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom controls */}
      <View style={styles.footer}>
        <Button title="Previous" variant="outline" onPress={() => goTo(index - 1)} disabled={index === 0} style={{ flex: 1 }} />
        <Button title="Skip" variant="outline" onPress={() => goTo(index + 1)} disabled={index === questions.length - 1} style={{ flex: 1 }} />
        <Button
          title={index === questions.length - 1 ? 'Done' : 'Next'}
          onPress={() => index === questions.length - 1 ? navigation.goBack() : goTo(index + 1)}
          style={{ flex: 1.3 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing['2xl'], paddingTop: Spacing['3xl'] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 44, height: 44, borderRadius: Radius.md,
    backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: { fontSize: 24, color: Colors.primary, marginTop: -2 },
  headerTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  headerSub: { fontSize: FontSize.sm, color: Colors.muted },
  counter: { fontSize: FontSize.base, fontWeight: '700', color: Colors.primary, width: 44, textAlign: 'right' },
  progressTrack: { height: 6, backgroundColor: '#E6F0E9', borderRadius: 3, marginTop: Spacing.md },
  progressFill: { height: '100%', backgroundColor: Colors.primaryLight, borderRadius: 3 },
  qText: { marginTop: Spacing['2xl'], fontSize: FontSize['2xl'], fontWeight: '600', color: Colors.primary, lineHeight: 28 },
  options: { gap: Spacing.sm, marginTop: Spacing.xl },
  opt: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    padding: Spacing.md, borderWidth: 1.5, borderColor: Colors.borderLight,
    backgroundColor: Colors.white, borderRadius: Radius.md,
  },
  optCorrect: { borderColor: Colors.success, backgroundColor: Colors.successBg },
  optWrong: { borderColor: Colors.error, backgroundColor: Colors.errorBg },
  optLetter: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#F0F7F2', alignItems: 'center', justifyContent: 'center',
  },
  optLetterText: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary },
  optText: { flex: 1, fontSize: FontSize.lg, color: Colors.primary },
  correctBadge: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.success },
  wrongBadge: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.error },
  textarea: {
    height: 160, borderWidth: 1, borderColor: Colors.borderLight, borderRadius: Radius.md,
    backgroundColor: Colors.white, padding: Spacing.md, fontSize: FontSize.md,
    color: Colors.primary, textAlignVertical: 'top',
  },
  feedbackBox: { marginTop: Spacing.lg, padding: Spacing.lg, backgroundColor: Colors.successBg, borderRadius: Radius.md },
  feedbackTitle: { fontSize: FontSize.base, fontWeight: '700', color: Colors.primary },
  feedbackBody: { fontSize: FontSize.base, color: Colors.primary, marginTop: 4, lineHeight: 20 },
  footer: {
    position: 'absolute', left: Spacing['2xl'], right: Spacing['2xl'], bottom: Spacing['2xl'],
    flexDirection: 'row', gap: Spacing.sm,
  },
});
