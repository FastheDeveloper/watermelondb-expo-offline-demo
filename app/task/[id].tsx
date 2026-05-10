import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTask } from '../../src/hooks/useTasks';
import { useTaskActions } from '../../src/hooks/useTaskActions';
import { useSyncContext } from '../../src/providers/SyncProvider';
import { useNetInfo } from '../../src/hooks/useNetInfo';
import { NetworkBanner } from '../../src/components/NetworkBanner';
import { SyncStatusBadge } from '../../src/components/SyncStatusBadge';
import { STATUS_COLORS } from '../../src/constants/config';
import { formatDueDate } from '../../src/utils/formatDate';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { task, isLoading } = useTask(id);
  const { confirmTask, acceptTask } = useTaskActions();
  const { triggerSync } = useSyncContext();
  const { isOnline } = useNetInfo();

  const [treesPlanted, setTreesPlanted] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading || !task) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const statusColor = STATUS_COLORS[task.status] ?? '#6B7280';
  const canConfirm = task.status === 'in_progress';
  const canAccept = task.status === 'assigned';
  const isFormValid = treesPlanted.trim() !== '' && Number(treesPlanted) > 0;

  const handleAccept = async (): Promise<void> => {
    try {
      await acceptTask(task.id);
      if (isOnline) {
        await triggerSync();
      }
    } catch (error) {
      console.error('Accept failed:', error);
    }
  };

  const handleConfirm = async (): Promise<void> => {
    if (!isFormValid) return;

    setIsSubmitting(true);
    try {
      await confirmTask(task.id, {
        treeSpeciesName: 'Default Species',
        treesPlantedCount: Number(treesPlanted),
        remarks,
        latitude: task.latitude,
        longitude: task.longitude,
      });

      // Attempt sync immediately if online
      if (isOnline) {
        await triggerSync();
      }

      Alert.alert(
        isOnline ? 'Task Confirmed' : 'Saved Offline',
        isOnline
          ? 'Your confirmation has been submitted and synced.'
          : 'Your confirmation is saved locally and will sync when you are back online.',
        [{ text: 'OK', onPress: () => router.back() }],
      );
    } catch (error) {
      console.error('Confirm failed:', error);
      Alert.alert('Error', 'Failed to confirm task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <NetworkBanner />

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <SyncStatusBadge isSynced={task.isSynced} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status */}
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusLabel, { color: statusColor }]}>
            {task.status.replace('_', ' ')}
          </Text>
          <Text style={styles.taskType}>{task.taskType}</Text>
        </View>

        {/* Title & Description */}
        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.description}>{task.description}</Text>

        {/* Info Cards */}
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Location</Text>
          <Text style={styles.infoValue}>{task.locationName}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Due Date</Text>
          <Text style={styles.infoValue}>{formatDueDate(task.dueDate)}</Text>
        </View>

        {task.latitude && task.longitude && (
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Coordinates</Text>
            <Text style={styles.infoValue}>
              {task.latitude.toFixed(4)}, {task.longitude.toFixed(4)}
            </Text>
          </View>
        )}

        {/* Accept Button */}
        {canAccept && (
          <Pressable style={styles.acceptButton} onPress={handleAccept}>
            <Text style={styles.acceptButtonText}>Accept Task</Text>
          </Pressable>
        )}

        {/* Confirm Form — only shown for in_progress tasks */}
        {canConfirm && (
          <View style={styles.confirmForm}>
            <Text style={styles.formTitle}>Confirm Completion</Text>

            <Text style={styles.inputLabel}>Trees Planted *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 25"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={treesPlanted}
              onChangeText={setTreesPlanted}
            />

            <Text style={styles.inputLabel}>Remarks</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="Any notes about the planting..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              value={remarks}
              onChangeText={setRemarks}
            />

            <Pressable
              style={[
                styles.confirmButton,
                (!isFormValid || isSubmitting) && styles.buttonDisabled,
              ]}
              onPress={handleConfirm}
              disabled={!isFormValid || isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmButtonText}>
                  {isOnline ? 'Submit Confirmation' : 'Save Offline'}
                </Text>
              )}
            </Pressable>
          </View>
        )}

        {/* Completed state */}
        {task.status === 'completed' && (
          <View style={styles.completedBanner}>
            <Text style={styles.completedText}>This task has been completed.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  backText: {
    fontSize: 16,
    color: '#3B82F6',
    fontWeight: '500',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  taskType: {
    fontSize: 12,
    color: '#9CA3AF',
    textTransform: 'capitalize',
    marginLeft: 'auto',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 28,
  },
  description: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
    marginBottom: 20,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  acceptButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  confirmForm: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  formTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
    marginBottom: 14,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  confirmButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  completedBanner: {
    backgroundColor: '#D1FAE5',
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
    alignItems: 'center',
  },
  completedText: {
    fontSize: 15,
    color: '#065F46',
    fontWeight: '500',
  },
});
