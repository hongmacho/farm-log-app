import { useEffect, useState } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider } from 'expo-sqlite';
import MaterialCommunityIcon from '@expo/vector-icons/MaterialCommunityIcons';
import { initializeDatabase } from './lib/db';
import { useFarmStore } from './lib/store/farmStore';
import { CropService } from './lib/services/cropService';
import { TaskService } from './lib/services/taskService';
import { ExpenseService } from './lib/services/expenseService';
import { HarvestService } from './lib/services/harvestService';
import HomeScreen from './screens/HomeScreen';
import RecordsScreen from './screens/RecordsScreen';
import ReportsScreen from './screens/ReportsScreen';
import SettingsScreen from './screens/SettingsScreen';
import CropDetailScreen from './screens/CropDetailScreen';
import CropCreateScreen from './screens/CropCreateScreen';
import TaskCreateScreen from './screens/TaskCreateScreen';
import ExpenseCreateScreen from './screens/ExpenseCreateScreen';
import HarvestCreateScreen from './screens/HarvestCreateScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home';

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Records') {
            iconName = focused ? 'clipboard-list' : 'clipboard-list-outline';
          } else if (route.name === 'Reports') {
            iconName = focused ? 'chart-box' : 'chart-box-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'cog' : 'cog-outline';
          }

          return <MaterialCommunityIcon name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#888',
        headerShown: true,
        headerTintColor: '#333',
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: '우리 농장',
        }}
      />
      <Tab.Screen
        name="Records"
        component={RecordsScreen}
        options={{
          title: '기록',
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          title: '리포트',
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: '설정',
        }}
      />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={HomeTabs} />
      <Stack.Group
        screenOptions={{
          presentation: 'modal',
          headerShown: true,
        }}
      >
        <Stack.Screen
          name="CropCreate"
          component={CropCreateScreen}
          options={{
            title: '작물 추가',
          }}
        />
        <Stack.Screen
          name="CropDetail"
          component={CropDetailScreen}
          options={{
            title: '작물 상세',
          }}
        />
        <Stack.Screen
          name="TaskCreate"
          component={TaskCreateScreen}
          options={{
            title: '작업 기록',
          }}
        />
        <Stack.Screen
          name="ExpenseCreate"
          component={ExpenseCreateScreen}
          options={{
            title: '비용 기록',
          }}
        />
        <Stack.Screen
          name="HarvestCreate"
          component={HarvestCreateScreen}
          options={{
            title: '수확 기록',
          }}
        />
      </Stack.Group>
    </Stack.Navigator>
  );
}

function AppContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const setCrops = useFarmStore((state) => state.setCrops);
  const setTasks = useFarmStore((state) => state.setTasks);
  const setExpenses = useFarmStore((state) => state.setExpenses);
  const setHarvests = useFarmStore((state) => state.setHarvests);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const db = await initializeDatabase();
        const cropService = new CropService(db);
        const taskService = new TaskService(db);
        const expenseService = new ExpenseService(db);
        const harvestService = new HarvestService(db);

        const [crops, tasks, expenses, harvests] = await Promise.all([
          cropService.getAllCrops(),
          taskService.getAllTasks(),
          expenseService.getAllExpenses(),
          harvestService.getAllHarvests(),
        ]);

        setCrops(crops);
        setTasks(tasks);
        setExpenses(expenses);
        setHarvests(harvests);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'red', fontSize: 16, textAlign: 'center', padding: 20 }}>
          Error: {error}
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SQLiteProvider databaseName="farmlog.db">
      <AppContent />
    </SQLiteProvider>
  );
}
