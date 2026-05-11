import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { theme } from '@theme';

interface TypographyProps extends TextProps {
  variant?: keyof typeof theme.typography.sizes;
  color?: string;
  weight?: keyof typeof theme.typography.fonts;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'md',
  color = theme.colors.text,
  weight = 'regular',
  align = 'left',
  style,
  children,
  ...props
}) => {
  return (
    <Text
      style={[
        {
          fontSize: theme.typography.sizes[variant],
          color: color,
          fontWeight: weight === 'bold' ? '700' : weight === 'medium' ? '500' : '400',
          textAlign: align,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};
