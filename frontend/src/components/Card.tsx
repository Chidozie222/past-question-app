import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius, FontSize, Spacing } from '../theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}

export function Card({ children, style, onPress }: CardProps) {
  if (onPress) {
    return (
      <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.8}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

// Icon tile (the square icon containers used throughout)
interface TileProps {
  color?: string;
  bgColor?: string;
  size?: number;
  children: React.ReactNode;
}

export function Tile({ color = Colors.primary, bgColor = Colors.primaryBg, size = 44, children }: TileProps) {
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: bgColor }]}>
      {children}
    </View>
  );
}

// Chip / pill badge
interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
  bgColor?: string;
}

export function Chip({ label, active, onPress, color, bgColor }: ChipProps) {
  const bg = bgColor || (active ? Colors.primary : Colors.white);
  const fg = color || (active ? Colors.white : Colors.primary);
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.chip, { backgroundColor: bg, borderColor: active ? Colors.primary : Colors.borderLight }]}
    >
      <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
  tile: {
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  chipText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
});
