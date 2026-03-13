import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { AuthProvider } from './context/AuthContext';
import { GroupProvider } from './context/GroupContext';
import { ParentalProvider } from './context/ParentalContext';
import { SoloProvider } from './context/SoloContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <GroupProvider>
        <ParentalProvider>
          <SoloProvider>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="login" />
                <Stack.Screen name="home" />
                <Stack.Screen name="session/create-group" />
                <Stack.Screen name="session/group-lobby" />
                <Stack.Screen name="session/group-map" />
                <Stack.Screen name="session/create-parental" />
                <Stack.Screen name="session/parental-map" />
                <Stack.Screen name="session/child-map" />
                <Stack.Screen name="session/solo" />
                <Stack.Screen name="session/solo-map" />
                <Stack.Screen name="session/solo-summary" />
              </Stack>
              <StatusBar style="auto" />
            </ThemeProvider>
          </SoloProvider>
        </ParentalProvider>
      </GroupProvider>
    </AuthProvider>
  );
}