import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar, Text } from 'react-native';
import { COLORS } from './src/constants/theme';
import { useAuthStore } from './src/store/authStore';

// Auth Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';

// Worker Screens
import ShiftFeedScreen from './src/screens/worker/ShiftFeedScreen';
import MyShiftsScreen from './src/screens/worker/MyShiftsScreen';
import EarningsScreen from './src/screens/worker/EarningsScreen';
import WorkerProfileScreen from './src/screens/worker/WorkerProfileScreen';

// Business Screens
import BusinessShiftsScreen from './src/screens/business/BusinessShiftsScreen';
import PostShiftScreen from './src/screens/business/PostShiftScreen';
import BusinessProfileScreen from './src/screens/business/BusinessProfileScreen';

// Shared Screens
import ShiftDetailScreen from './src/screens/shared/ShiftDetailScreen';
import ChatScreen from './src/screens/shared/ChatScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function WorkerTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: { paddingBottom: 4, height: 56 },
        headerStyle: { backgroundColor: COLORS.white },
        headerTitleStyle: { fontWeight: '600', color: COLORS.text },
      }}
    >
      <Tab.Screen
        name="ShiftFeed"
        component={ShiftFeedScreen}
        options={{
          title: 'Shifts',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🔍</Text>,
        }}
      />
      <Tab.Screen
        name="WorkerMyShifts"
        component={MyShiftsScreen}
        options={{
          title: 'My Shifts',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>📋</Text>,
        }}
      />
      <Tab.Screen
        name="Earnings"
        component={EarningsScreen}
        options={{
          title: 'Earnings',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>💰</Text>,
        }}
      />
      <Tab.Screen
        name="WorkerProfile"
        component={WorkerProfileScreen}
        options={{
          title: 'Profile',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>👤</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

function BusinessTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: { paddingBottom: 4, height: 56 },
        headerStyle: { backgroundColor: COLORS.white },
        headerTitleStyle: { fontWeight: '600', color: COLORS.text },
      }}
    >
      <Tab.Screen
        name="BusinessShifts"
        component={BusinessShiftsScreen}
        options={{
          title: 'My Shifts',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>📋</Text>,
        }}
      />
      <Tab.Screen
        name="BusinessProfile"
        component={BusinessProfileScreen}
        options={{
          title: 'Profile',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🏪</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function WorkerStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.white },
        headerTintColor: COLORS.primary,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name="WorkerHome" component={WorkerTabs} options={{ headerShown: false }} />
      <Stack.Screen name="ShiftDetail" component={ShiftDetailScreen} options={{ title: 'Shift Details' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Chat' }} />
    </Stack.Navigator>
  );
}

function BusinessStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.white },
        headerTintColor: COLORS.primary,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name="BusinessHome" component={BusinessTabs} options={{ headerShown: false }} />
      <Stack.Screen name="PostShift" component={PostShiftScreen} options={{ title: 'Post a Shift' }} />
      <Stack.Screen name="ShiftDetail" component={ShiftDetailScreen} options={{ title: 'Shift Details' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Chat' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      {!isAuthenticated ? (
        <AuthStack />
      ) : user?.type === 'business' ? (
        <BusinessStack />
      ) : (
        <WorkerStack />
      )}
    </NavigationContainer>
  );
}
