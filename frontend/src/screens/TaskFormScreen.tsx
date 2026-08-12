import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, Priority } from '../types';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, spacing, fontSizes, priorityColor } from '../utils/theme';
import { createTaskRequest, updateTaskRequest } from '../services/taskService';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskForm'>;

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

const TaskFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const existingTask = route.params?.task;
  const isEditing = !!existingTask;

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(existingTask?.description ?? '');
  const [category, setCategory] = useState(existingTask?.category ?? '');
  const [priority, setPriority] = useState<Priority>(existingTask?.priority ?? 'medium');
  const [dateTime, setDateTime] = useState(
    existingTask ? new Date(existingTask.dateTime) : new Date()
  );
  const [deadline, setDeadline] = useState(
    existingTask ? new Date(existingTask.deadline) : new Date(Date.now() + 60 * 60 * 1000)
  );
  const [showDatePicker, setShowDatePicker] = useState<'dateTime' | 'deadline' | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = 'Title is required';
    if (deadline.getTime() < dateTime.getTime()) {
      nextErrors.deadline = 'Deadline should be after the scheduled time';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category: category.trim() || 'General',
        priority,
        dateTime: dateTime.toISOString(),
        deadline: deadline.toISOString(),
      };
      if (isEditing && existingTask) {
        await updateTaskRequest(existingTask._id, payload);
      } else {
        await createTaskRequest(payload);
      }
      navigation.goBack();
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Could not save the task.';
      Alert.alert('Save failed', message);
    } finally {
      setSaving(false);
    }
  };

  const onPickerChange = (field: 'dateTime' | 'deadline') => (_: any, selected?: Date) => {
    setShowDatePicker(Platform.OS === 'ios' ? field : null);
    if (selected) {
      if (field === 'dateTime') setDateTime(selected);
      else setDeadline(selected);
    }
  };

  const formatDisplay = (d: Date) =>
    d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <Text style={styles.title}>{isEditing ? 'Edit Task' : 'New Task'}</Text>

      <InputField
        label="Title"
        placeholder="e.g. Finish project report"
        value={title}
        onChangeText={setTitle}
        error={errors.title}
      />
      <InputField
        label="Description"
        placeholder="Optional details..."
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
        style={styles.multiline}
      />
      <InputField
        label="Category / Tag"
        placeholder="e.g. Work, Personal"
        value={category}
        onChangeText={setCategory}
      />

      <Text style={styles.label}>Priority</Text>
      <View style={styles.priorityRow}>
        {PRIORITIES.map((p) => {
          const active = priority === p;
          const color = priorityColor(p);
          return (
            <TouchableOpacity
              key={p}
              onPress={() => setPriority(p)}
              style={[
                styles.priorityChip,
                { borderColor: color },
                active && { backgroundColor: color },
              ]}
            >
              <Text style={[styles.priorityChipText, active && { color: '#0F1226' }]}>
                {p.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Scheduled Date &amp; Time</Text>
      <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker('dateTime')}>
        <Text style={styles.dateButtonText}>{formatDisplay(dateTime)}</Text>
      </TouchableOpacity>

      <Text style={styles.label}>Deadline</Text>
      <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker('deadline')}>
        <Text style={styles.dateButtonText}>{formatDisplay(deadline)}</Text>
      </TouchableOpacity>
      {!!errors.deadline && <Text style={styles.errorText}>{errors.deadline}</Text>}

      {showDatePicker && (
        <DateTimePicker
          value={showDatePicker === 'dateTime' ? dateTime : deadline}
          mode="datetime"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onPickerChange(showDatePicker)}
        />
      )}

      <PrimaryButton
        label={isEditing ? 'Save Changes' : 'Add Task'}
        onPress={handleSave}
        loading={saving}
        style={styles.saveButton}
      />
      <PrimaryButton
        label="Cancel"
        onPress={() => navigation.goBack()}
        variant="outline"
        style={styles.cancelButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  title: {
    color: colors.textPrimary,
    fontSize: fontSizes.xl,
    fontWeight: '800',
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  priorityRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  priorityChip: {
    borderWidth: 1.5,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginRight: spacing.sm,
  },
  priorityChipText: {
    color: colors.textPrimary,
    fontSize: fontSizes.sm - 1,
    fontWeight: '700',
  },
  dateButton: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  dateButtonText: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSizes.sm,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
  cancelButton: {
    marginTop: spacing.sm,
  },
});

export default TaskFormScreen;
