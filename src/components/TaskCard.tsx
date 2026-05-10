import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SyncStatusBadge } from './SyncStatusBadge';
import { STATUS_COLORS } from '../constants/config';
import { formatDueDate } from '../utils/formatDate';
import type Task from '../database/models/Task';

interface TaskCardProps {
  task: Task;
  onPress: (id: string) => void;
}

export const TaskCard = ({ task, onPress }: TaskCardProps) => {
  const statusColor = STATUS_COLORS[task.status] ?? '#6B7280';

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => onPress(task.id)}
    >
      <View style={styles.header}>
        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        <Text style={styles.status}>{task.status.replace('_', ' ')}</Text>
        <View style={styles.spacer} />
        <SyncStatusBadge isSynced={task.isSynced} />
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {task.title}
      </Text>

      <View style={styles.meta}>
        <Text style={styles.metaText}>{task.locationName}</Text>
        <Text style={styles.metaText}>{formatDueDate(task.dueDate)}</Text>
      </View>

      <Text style={styles.type}>{task.taskType}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
    color: '#6B7280',
  },
  spacer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 22,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#6B7280',
  },
  type: {
    fontSize: 12,
    color: '#9CA3AF',
    textTransform: 'capitalize',
    marginTop: 4,
  },
});
