import { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function IndexScreen() {
  useEffect(() => {
    // TODO Day 1 Block 4: Check JWT token in AsyncStorage
    // If exists -> redirect to /(app)/users
    // If not    -> redirect to /(auth)/login
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('accessToken');
      // For now just show splash. Wire up routing in Block 4.
      console.log('Token check:', token ? 'present' : 'absent');
    };
    checkAuth();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chat Demo</Text>
      <ActivityIndicator size="small" color="#666" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111111',
  },
});
