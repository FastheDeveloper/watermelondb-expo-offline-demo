import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface SyncStatusBadgeProps {
  isSynced: boolean;
}

export const SyncStatusBadge = ({ isSynced }: SyncStatusBadgeProps) => {
  return (
    <View style={[styles.badge, isSynced ? styles.synced : styles.pending]}>
      <Text style={styles.text}>{isSynced ? 'Synced' : 'Pending'}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  synced: {
    backgroundColor: '#D1FAE5',
  },
  pending: {
    backgroundColor: '#FEF3C7',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1F2937',
  },
});
