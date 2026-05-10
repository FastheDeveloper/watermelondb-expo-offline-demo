import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNetInfo } from '../hooks/useNetInfo';
import { useSyncContext } from '../providers/SyncProvider';

export const NetworkBanner = () => {
  const { isOnline } = useNetInfo();
  const { isSyncing } = useSyncContext();

  if (isOnline && !isSyncing) return null;

  const label = !isOnline ? 'Offline — changes saved locally' : 'Syncing...';
  const bgColor = !isOnline ? '#EF4444' : '#F59E0B';

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    alignItems: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
