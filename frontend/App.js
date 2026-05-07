import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { StaffProvider } from './src/context/StaffContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <StaffProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </StaffProvider>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
