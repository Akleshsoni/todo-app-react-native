import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Priority } from '../types';
import { priorityColor, radius, spacing, fontSizes } from '../utils/theme';

const PriorityBadge: React.FC<{ priority: Priority }> = ({ priority }) => {
  const color = priorityColor(priority);
  return (
    <View style={[styles.badge, { backgroundColor: `${color}26`, borderColor: color }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }]}>{priority.toUpperCase()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  text: {
    fontSize: fontSizes.sm - 2,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default PriorityBadge;
