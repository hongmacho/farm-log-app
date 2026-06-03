import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Text, FlatList, Pressable } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFarmStore } from '../lib/store/farmStore';
import { Crop, Task, Expense, Harvest } from '../lib/types';
import { CalculationService } from '../lib/services/calculationService';

const calculationService = new CalculationService();

type ActivityItem = (Task | Expense | Harvest) & { type: 'task' | 'expense' | 'harvest' };

export default function HomeScreen({ navigation }: any) {
  const { crops, tasks, expenses, harvests } = useFarmStore((state) => ({
    crops: state.crops,
    tasks: state.tasks,
    expenses: state.expenses,
    harvests: state.harvests,
  }));

  const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);
  const [monthlyExpense, setMonthlyExpense] = useState(0);

  useEffect(() => {
    // Calculate recent activities (last 7 days)
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const activities: ActivityItem[] = [
      ...tasks
        .filter((t) => new Date(t.taskDate) >= sevenDaysAgo)
        .map((t) => ({ ...t, type: 'task' as const })),
      ...expenses
        .filter((e) => new Date(e.expenseDate) >= sevenDaysAgo)
        .map((e) => ({ ...e, type: 'expense' as const })),
      ...harvests
        .filter((h) => new Date(h.harvestDate) >= sevenDaysAgo)
        .map((h) => ({ ...h, type: 'harvest' as const })),
    ].sort((a, b) => {
      const dateA = a.type === 'expense' ? a.expenseDate : a.type === 'task' ? a.taskDate : a.harvestDate;
      const dateB = b.type === 'expense' ? b.expenseDate : b.type === 'task' ? b.taskDate : b.harvestDate;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });

    setRecentActivities(activities.slice(0, 10));

    // Calculate this month's expenses
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthExpenses = expenses.filter(
      (e) => e.expenseDate.substring(0, 7) === currentMonth
    );
    const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    setMonthlyExpense(total);
  }, [tasks, expenses, harvests]);

  const getCropName = (cropId: string): string => {
    return crops.find((c) => c.id === cropId)?.name || 'Unknown';
  };

  const getActivityTitle = (activity: ActivityItem): string => {
    if (activity.type === 'task') {
      return `${getCropName((activity as Task).cropId)} - ${(activity as Task).taskType}`;
    } else if (activity.type === 'expense') {
      return `${getCropName((activity as Expense).cropId)} - ${(activity as Expense).itemName || '비용'}`;
    } else {
      return `${getCropName((activity as Harvest).cropId)} - 수확`;
    }
  };

  const renderActivityItem = ({ item }: { item: ActivityItem }) => {
    let iconName: React.ComponentProps<typeof MaterialCommunityIcons>['name'] = 'check-circle';
    let date = '';

    if (item.type === 'task') {
      iconName = 'briefcase';
      date = (item as Task).taskDate;
    } else if (item.type === 'expense') {
      iconName = 'cash';
      date = (item as Expense).expenseDate;
    } else {
      iconName = 'basket';
      date = (item as Harvest).harvestDate;
    }

    const daysAgo = Math.floor(
      (new Date().getTime() - new Date(date).getTime()) / (1000 * 60 * 60 * 24)
    );

    return (
      <View style={styles.activityItem}>
        <MaterialCommunityIcons name={iconName} size={24} color="#2196F3" />
        <View style={styles.activityContent}>
          <Text style={styles.activityTitle}>{getActivityTitle(item)}</Text>
          <Text style={styles.activityDate}>
            {daysAgo === 0 ? '오늘' : daysAgo === 1 ? '어제' : `${daysAgo}일 전`}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="leaf" size={24} color="#4CAF50" />
          <Text style={styles.statValue}>{crops.length}</Text>
          <Text style={styles.statLabel}>작물</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="cash" size={24} color="#FF9800" />
          <Text style={styles.statValue}>{calculationService.formatCurrency(monthlyExpense, 'KRW')}</Text>
          <Text style={styles.statLabel}>이번 달 비용</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="sync" size={24} color="#2196F3" />
          <Text style={styles.statValue}>✓</Text>
          <Text style={styles.statLabel}>동기화 완료</Text>
        </View>
      </View>

      {/* Active Crops */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>활성 작물</Text>
          <Pressable onPress={() => navigation.navigate('CropCreate')}>
            <MaterialCommunityIcons name="plus-circle" size={28} color="#2196F3" />
          </Pressable>
        </View>

        {crops.length === 0 ? (
          <Text style={styles.emptyText}>등록된 작물이 없습니다.</Text>
        ) : (
          crops.map((crop) => (
            <Pressable
              key={crop.id}
              onPress={() => navigation.navigate('CropDetail', { cropId: crop.id })}
              style={styles.cropCard}
            >
              <View style={styles.cropCardContent}>
                <View>
                  <Text style={styles.cropName}>{crop.name}</Text>
                  {crop.plantingDate && (
                    <Text style={styles.cropDate}>파종: {crop.plantingDate}</Text>
                  )}
                  {crop.expectedHarvestDate && (
                    <Text style={styles.cropDate}>예상 수확: {crop.expectedHarvestDate}</Text>
                  )}
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#888" />
              </View>
            </Pressable>
          ))
        )}
      </View>

      {/* Recent Activities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>최근 활동 (7일)</Text>
        {recentActivities.length === 0 ? (
          <Text style={styles.emptyText}>최근 활동이 없습니다.</Text>
        ) : (
          <FlatList
            scrollEnabled={false}
            data={recentActivities}
            keyExtractor={(item) => item.id}
            renderItem={renderActivityItem}
          />
        )}
      </View>

      {/* Quick Action Buttons */}
      <View style={styles.quickActionsContainer}>
        <Pressable
          style={[styles.quickButton, { backgroundColor: '#E3F2FD' }]}
          onPress={() => navigation.navigate('TaskCreate')}
        >
          <MaterialCommunityIcons name="camera" size={24} color="#2196F3" />
          <Text style={styles.quickButtonText}>사진촬영</Text>
        </Pressable>
        <Pressable
          style={[styles.quickButton, { backgroundColor: '#FCE4EC' }]}
          onPress={() => navigation.navigate('ExpenseCreate')}
        >
          <MaterialCommunityIcons name="cash" size={24} color="#E91E63" />
          <Text style={styles.quickButtonText}>비용기록</Text>
        </Pressable>
        <Pressable
          style={[styles.quickButton, { backgroundColor: '#F1F8E9' }]}
          onPress={() => navigation.navigate('HarvestCreate')}
        >
          <MaterialCommunityIcons name="barley" size={24} color="#8BC34A" />
          <Text style={styles.quickButtonText}>수확기록</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  section: {
    marginTop: 12,
    paddingHorizontal: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  cropCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    marginBottom: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cropCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cropName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  cropDate: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  activityItem: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  activityDate: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    paddingVertical: 20,
    fontSize: 13,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    marginBottom: 20,
  },
  quickButton: {
    flex: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickButtonText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#333',
  },
});
