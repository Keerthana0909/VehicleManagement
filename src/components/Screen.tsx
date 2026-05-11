import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@theme';

interface ScreenProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scrollable?: boolean;
  edges?: readonly ('top' | 'right' | 'bottom' | 'left')[];
  backgroundColor?: string;
}

export const Screen: React.FC<ScreenProps> = ({
  children,
  style,
  scrollable = false,
  edges = ['top', 'left', 'right'],
  backgroundColor = theme.colors.background,
}) => {
  const Container = scrollable ? ScrollView : View;

  return (
    <SafeAreaView edges={edges} style={[styles.container, { backgroundColor }]}>
      <Container
        style={[styles.inner, style]}
        contentContainerStyle={scrollable ? [styles.scrollContent, style] : undefined}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </Container>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xl,
  },
});
