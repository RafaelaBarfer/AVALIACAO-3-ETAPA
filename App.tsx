import React, { useState } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { MyFeelingsScreen } from './src/screens/MyFeelingsScreen';
import { PartnerScreen } from './src/screens/PartnerScreen';
import { GoldenRulesScreen } from './src/screens/GoldenRulesScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { ProfileSetupScreen } from './src/screens/ProfileSetupScreen';
import { COLORS } from './src/constants/theme';

const Tab = createBottomTabNavigator();

function RootNavigator() {
  const { user, loading } = useAuth();
  const [cadastroPendente, setCadastroPendente] = useState<any | null>(null);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.pillDark} />
      </View>
    );
  }

  if (!user && !cadastroPendente) {
    return <AuthScreen onGoToSetup={(dados) => setCadastroPendente(dados)} />;
  }

  if (!user && cadastroPendente) {
    return (
      <ProfileSetupScreen
        dadosIniciais={cadastroPendente}
        onConcluido={() => setCadastroPendente(null)}
        onVoltar={() => setCadastroPendente(null)}
      />
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: COLORS.pillDark,
          tabBarInactiveTintColor: COLORS.textMuted,
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabBarLabel,
        }}
      >
        <Tab.Screen
          name="MeusSentimentos"
          component={MyFeelingsScreen}
          options={{
            tabBarLabel: 'Eu',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'heart' : 'heart-outline'} size={24} color={color} />
            ),
          }}
        />

        <Tab.Screen
          name="RegrasDeOuro"
          component={GoldenRulesScreen}
          options={{
            tabBarLabel: 'Regras de Ouro',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'bookmark' : 'bookmark-outline'} size={24} color={color} />
            ),
          }}
        />

        <Tab.Screen
          name="MinhaPessoa"
          component={PartnerScreen}
          options={{
            tabBarLabel: 'Pessoa Querida',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'sparkles' : 'sparkles-outline'} size={24} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1.5,
    borderTopColor: COLORS.borderSoft,
    height: 70,
    paddingBottom: 10,
    paddingTop: 8,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 10,
  },
  tabBarLabel: { fontSize: 11, fontWeight: '700' },
});