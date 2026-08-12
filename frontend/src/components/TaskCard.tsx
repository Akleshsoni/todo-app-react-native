import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Task } from '../types';
import { colors, radius, spacing, fontSizes } from '../utils/theme';
import PriorityBadge from './PriorityBadge';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onPress: (task: Task) => void;
}

const formatDate = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const isOverdue = (task: Task): boolean =>
  !task.isCompleted && new Date(task.deadline).getTime() < Date.now();

const TaskCard: React.FC<Props> = ({ task, onToggle, onDelete, onPress }) => {
  const overdue = isOverdue(task);

  return (
    <TouchableOpacity
      style={[styles.card, task.isCompleted && styles.cardCompleted]}
      onPress={() => onPress(task)}
      activeOpacity={0.85}
    >
      <TouchableOpacity onPress={() => onToggle(task._id)} style={styles.checkbox}>
        <View style={[styles.checkboxInner, task.isCompleted && styles.checkboxChecked]}>
          {task.isCompleted && <Text style={styles.checkMark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, task.isCompleted && styles.titleCompleted]} numberOfLines={1}>
          {task.title}
        </Text>
        {!!task.description && (
          <Text style={styles.description} numberOfLines={2}>
            {task.description}
          </Text>
        )}
        <View style={styles.metaRow}>
          <PriorityBadge priority={task.priority} />
          <Text style={[styles.deadline, overdue && styles.overdueText]}>
            {overdue ? 'Overdue · ' : 'Due '}
            {formatDate(task.deadline)}
          </Text>
        </View>
        {!!task.category && <Text style={styles.category}>#{task.category}</Text>}
      </View>

      <TouchableOpacity onPress={() => onDelete(task._id)} style={styles.deleteButton}>
        <Text style={styles.deleteText}>✕</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'flex-start',
  },
  cardCompleted: {
    opacity: 0.55,
  },
  checkbox: {
    marginRight: spacing.sm,
    paddingTop: 2,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  checkMark: {
    color: '#fff',
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  description: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  deadline: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm - 1,
    marginLeft: spacing.sm,
  },
  overdueText: {
    color: colors.danger,
    fontWeight: '700',
  },
  category: {
    color: colors.accent,
    fontSize: fontSizes.sm - 2,
    marginTop: spacing.xs,
  },
  deleteButton: {
    paddingLeft: spacing.sm,
    paddingVertical: 2,
  },
  deleteText: {
    color: colors.textSecondary,
    fontSize: fontSizes.md,
  },
});

export default TaskCard;
