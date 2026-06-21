import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#ffffff' },
          headerShadowVisible: false,
          headerTintColor: '#111111',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        {/* TODO: Add (auth) and (app) route groups */}
        {/* <Stack.Screen name="(auth)" options={{ headerShown: false }} /> */}
        {/* <Stack.Screen name="(app)" options={{ headerShown: false }} /> */}
      </Stack>
    </GestureHandlerRootView>
  );
}
