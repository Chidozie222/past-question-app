import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator,
} from 'react-native';
import { resourcesApi } from '../../api';
import { Resource, ResourceType } from '../../types';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Chip } from '../../components/Card';
import { Linking } from 'react-native';

const TYPES: { label: string; value?: ResourceType }[] = [
  { label: 'All courses' },
  { label: 'PDF', value: 'PDF' },
  { label: 'Video', value: 'VIDEO' },
  { label: 'Audio', value: 'AUDIO' },
];

const typeIcon = (type: ResourceType) => ({ PDF: '📄', VIDEO: '▶️', AUDIO: '🎧' }[type]);

export default function LibraryScreen() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState<ResourceType | undefined>();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await resourcesApi.getAll({ type: activeType, q: search || undefined });
      setResources(data);
    } catch {}
    finally { setLoading(false); }
  }, [activeType, search]);

  useEffect(() => { load(); }, [load]);

  const grouped = resources.reduce<Record<string, Resource[]>>((acc, r) => {
    const key = `${r.course.code} — ${r.course.title}`;
    acc[key] = [...(acc[key] || []), r];
    return acc;
  }, {});

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Library</Text>
      <Text style={styles.sub}>Notes, papers and media for every course.</Text>

      <TextInput
        style={styles.search}
        placeholder="Search resources"
        placeholderTextColor={Colors.muted}
        value={search}
        onChangeText={setSearch}
        returnKeyType="search"
        onSubmitEditing={load}
      />

      <View style={styles.chips}>
        {TYPES.map((t) => (
          <Chip
            key={t.label} label={t.label}
            active={activeType === t.value}
            onPress={() => setActiveType(t.value)}
          />
        ))}
      </View>

      {loading
        ? <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
        : (
          <FlatList
            data={Object.entries(grouped)}
            keyExtractor={([k]) => k}
            contentContainerStyle={{ paddingBottom: 100 }}
            renderItem={({ item: [courseLabel, items] }) => (
              <View style={styles.group}>
                <View style={styles.groupHeader}>
                  <Text style={styles.groupTitle}>{courseLabel.split(' — ')[0]}</Text>
                  <Text style={styles.groupCount}>{items.length} resource{items.length !== 1 ? 's' : ''}</Text>
                </View>
                {items.map((r) => (
                  <TouchableOpacity
                    key={r.id} style={styles.row}
                    onPress={() => Linking.openURL(r.url)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.tile, { backgroundColor: r.type === 'PDF' ? Colors.primaryBg : r.type === 'VIDEO' ? Colors.infoBg : Colors.warningBg }]}>
                      <Text style={styles.tileIcon}>{typeIcon(r.type)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.resourceTitle}>{r.title}</Text>
                      <Text style={styles.resourceType}>{r.type === 'VIDEO' ? 'Video link' : r.type === 'AUDIO' ? 'Audio link' : 'PDF'}</Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
        )
      }
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing['2xl'], paddingTop: Spacing['3xl'] },
  title: { fontSize: FontSize['4xl'], fontWeight: '700', color: Colors.primary },
  sub: { fontSize: FontSize.base, color: Colors.muted, marginTop: Spacing.xs },
  search: {
    marginTop: Spacing.md, height: 48, borderWidth: 1, borderColor: Colors.borderLight,
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, backgroundColor: Colors.white,
    color: Colors.primary, fontSize: FontSize.md,
  },
  chips: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md, flexWrap: 'wrap' },
  group: { marginTop: Spacing.md },
  groupHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  groupTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  groupCount: { fontSize: FontSize.sm, color: Colors.muted },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm,
  },
  tile: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  tileIcon: { fontSize: 20 },
  resourceTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.primary },
  resourceType: { fontSize: FontSize.sm, color: Colors.muted, marginTop: 2 },
  chevron: { fontSize: 22, color: Colors.muted },
});
