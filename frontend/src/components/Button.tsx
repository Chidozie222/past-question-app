import React from 'react';
import {
  TouchableOpacity, Text, StyleSheet, ActivityIndicator,
  TouchableOpacityProps, ViewStyle, TextStyle,
} from 'react-native';
import { Colors, Radius, FontSize } from '../theme';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'outline' | 'ghost';
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({ title, variant = 'primary', loading, style, textStyle, disabled, ...props }: ButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.base, styles[variant], disabled || loading ? styles.disabled : null, style]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading
        ? <ActivityIndicator color={variant === 'primary' ? Colors.white : Colors.primary} />
        : <Text style={[styles.text, styles[`${variant}Text`], textStyle]}>{title}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderWidth: 1.5,
  },
  primary: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  outline: { backgroundColor: Colors.white, borderColor: Colors.borderLight },
  ghost: { backgroundColor: 'transparent', borderColor: 'transparent' },
  disabled: { opacity: 0.5 },
  text: { fontSize: FontSize.md, fontWeight: '600' },
  primaryText: { color: Colors.white },
  outlineText: { color: Colors.primary },
  ghostText: { color: Colors.primary },
});
