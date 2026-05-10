import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

interface NetInfoState {
  isOnline: boolean;
  isConnected: boolean;
  isInternetReachable: boolean;
}

export const useNetInfo = (): NetInfoState => {
  const [isConnected, setIsConnected] = useState(true);
  const [isInternetReachable, setIsInternetReachable] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? true);
      setIsInternetReachable(state.isInternetReachable ?? true);
    });

    NetInfo.fetch().then((state) => {
      setIsConnected(state.isConnected ?? true);
      setIsInternetReachable(state.isInternetReachable ?? true);
    });

    return () => unsubscribe();
  }, []);

  // Both must be true — catches "connected to WiFi but no internet"
  const isOnline = isConnected && isInternetReachable;

  return { isOnline, isConnected, isInternetReachable };
};
