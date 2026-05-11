import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Typography } from './Typography';
import { theme } from '@theme';

type StatusType = 'Active' | 'Scheduled' | 'Under Maintenance' | 'Deactivated';

interface BadgeProps {
  status: StatusType;
  style?: StyleProp<ViewStyle>;
}

const getStatusColor = (status: StatusType) => {
  switch (status) {
    case 'Active':
      return theme.colors.status.active;
    case 'Scheduled':
      return theme.colors.status.scheduled;
    case 'Under Maintenance':
      return theme.colors.status.maintenance;
    case 'Deactivated':
      return theme.colors.status.deactivated;
    default:
      return theme.colors.textSecondary;
  }
};

export const Badge: React.FC<BadgeProps> = ({ status, style }) => {
  const color = getStatusColor(status);
  return (
    <View style={[styles.container, { backgroundColor: `${color}15` }, style]}>
      <Typography variant="xs" weight="medium" color={color}>
        {status}
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radii.full,
    alignSelf: 'flex-start',
  },
});
