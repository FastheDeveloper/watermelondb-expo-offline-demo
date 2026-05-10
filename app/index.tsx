import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTasks } from '../src/hooks/useTasks';
import { useSyncContext } from '../src/providers/SyncProvider';
import { NetworkBanner } from '../src/components/NetworkBanner';
import { TaskCard } from '../src/components/TaskCard';
import { EmptyState } from '../src/components/EmptyState';
import { TASK_STATUSES } from '../src/constants/config';
import type Task from '../src/database/models/Task';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState('all');
  const { tasks, isLoading } = useTasks(activeFilter);
  const { triggerSync, isSyncing } = useSyncContext();

  const handleTaskPress = (id: string): void => {
    router.push(`/task/${id}`);
  };

  const renderTask = ({ item }: { item: Task }) => (
    <TaskCard task={item} onPress={handleTaskPress} />
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <NetworkBanner />

      <View style={styles.header}>
        <Text style={styles.title}>Tasks</Text>
        <Text style={styles.subtitle}>
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </Text>
      </View>

      {/* Filter tabs — queries run on SQLite, not API calls */}
      <View style={styles.filterRow}>
        {TASK_STATUSES.map((status) => (
          <Pressable
            key={status.value}
            style={[
              styles.filterChip,
              activeFilter === status.value && styles.filterChipActive,
            ]}
            onPress={() => setActiveFilter(status.value)}
          >
            <Text
              style={[
                styles.filterText,
                activeFilter === status.value && styles.filterTextActive,
              ]}
            >
              {status.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : (
        <FlatList
          data={tasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isSyncing}
              onRefresh={triggerSync}
              tintColor="#3B82F6"
            />
          }
          ListEmptyComponent={
            <EmptyState
              message={
                activeFilter === 'all'
                  ? 'No tasks yet. Pull to sync.'
                  : `No ${activeFilter.replace('_', ' ')} tasks.`
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  filterChipActive: {
    backgroundColor: '#111827',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
