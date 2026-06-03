import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, FlatList, Pressable, Dimensions } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFarmStore } from '../lib/store/farmStore';
import { Task, Expense, Harvest } from '../lib/types';
import { CalculationService } from '../lib/services/calculationService';

const calculationService = new CalculationService();

type TabType = 'tasks' | 'expenses' | 'harvests';

export default function RecordsScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<TabType>('tasks');
  const { crops, tasks, expenses, harvests } = useFarmStore((state) => ({
    crops: state.crops,
    tasks: state.tasks,
    expenses: state.expenses,
    harvests: state.harvests,
  }));

  const getCropName = (cropId: string): string => {
    return crops.find((c) => c.id === cropId)?.name || 'Unknown';
  };

  const renderTaskItem = ({ item }: { item: Task }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemContent}>
        <View>
          <Text style={styles.itemTitle}>{getCropName(item.cropId)} / {item.taskType}</Text>
          <Text style={styles.itemDate}>{item.taskDate}</Text>
          {item.photoPath && (
            <View style={styles.photoIndicator}>
              <MaterialCommunityIcons name="image" size={12} color="#2196F3" />
              <Text style={styles.photoText}>사진 있음</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  const renderExpenseItem = ({ item }: { item: Expense }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemContent}>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemTitle}>
            {getCropName(item.cropId)} - {item.itemName || '비용'}
          </Text>
          <Text style={styles.itemDate}>{item.expenseDate}</Text>
        </View>
        <Text style={styles.itemAmount}>{calculationService.formatCurrency(item.amount, 'KRW')}</Text>
      </View>
    </View>
  );

  const renderHarvestItem = ({ item }: { item: Harvest }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemContent}>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemTitle}>{getCropName(item.cropId)} 수확</Text>
          <Text style={styles.itemDate}>
            {item.quantity}{item.unit} / {item.harvestDate}
          </Text>
        </View>
        <View style={styles.revenueInfo}>
          <Text style={styles.revenueLabel}>수익:</Text>
          <Text style={styles.revenueAmount}>
            {calculationService.formatCurrency(
              item.actualRevenue || item.estimatedRevenue || 0,
              'KRW'
            )}
          </Text>
        </View>
      </View>
    </View>
  );

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <Pressable
          style={[styles.tabButton, activeTab === 'tasks' && styles.activeTab]}
          onPress={() => setActiveTab('tasks')}
        >
          <Text style={[styles.tabText, activeTab === 'tasks' && styles.activeTabText]}>
            작업 ({tasks.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tabButton, activeTab === 'expenses' && styles.activeTab]}
          onPress={() => setActiveTab('expenses')}
        >
          <Text style={[styles.tabText, activeTab === 'expenses' && styles.activeTabText]}>
            비용 ({expenses.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tabButton, activeTab === 'harvests' && styles.activeTab]}
          onPress={() => setActiveTab('harvests')}
        >
          <Text style={[styles.tabText, activeTab === 'harvests' && styles.activeTabText]}>
            수확 ({harvests.length})
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {activeTab === 'tasks' && (
          <>
            <Pressable
              style={styles.addButton}
              onPress={() => navigation.navigate('TaskCreate')}
            >
              <MaterialCommunityIcons name="plus" size={20} color="#2196F3" />
              <Text style={styles.addButtonText}>새 작업 기록</Text>
            </Pressable>
            {tasks.length === 0 ? (
              <Text style={styles.emptyText}>등록된 작업이 없습니다.</Text>
            ) : (
              <FlatList
                scrollEnabled={false}
                data={[...tasks].sort(
                  (a, b) => new Date(b.taskDate).getTime() - new Date(a.taskDate).getTime()
                )}
                keyExtractor={(item) => item.id}
                renderItem={renderTaskItem}
              />
            )}
          </>
        )}

        {activeTab === 'expenses' && (
          <>
            <Pressable
              style={styles.addButton}
              onPress={() => navigation.navigate('ExpenseCreate')}
            >
              <MaterialCommunityIcons name="plus" size={20} color="#E91E63" />
              <Text style={styles.addButtonText}>새 비용 기록</Text>
            </Pressable>
            {expenses.length > 0 && (
              <View style={styles.expenseSummary}>
                <Text style={styles.summaryLabel}>총 비용:</Text>
                <Text style={styles.summaryValue}>
                  {calculationService.formatCurrency(totalExpenses, 'KRW')}
                </Text>
              </View>
            )}
            {expenses.length === 0 ? (
              <Text style={styles.emptyText}>등록된 비용이 없습니다.</Text>
            ) : (
              <FlatList
                scrollEnabled={false}
                data={[...expenses].sort(
                  (a, b) =>
                    new Date(b.expenseDate).getTime() -
                    new Date(a.expenseDate).getTime()
                )}
                keyExtractor={(item) => item.id}
                renderItem={renderExpenseItem}
              />
            )}
          </>
        )}

        {activeTab === 'harvests' && (
          <>
            <Pressable
              style={styles.addButton}
              onPress={() => navigation.navigate('HarvestCreate')}
            >
              <MaterialCommunityIcons name="plus" size={20} color="#8BC34A" />
              <Text style={styles.addButtonText}>새 수확 기록</Text>
            </Pressable>
            {harvests.length === 0 ? (
              <Text style={styles.emptyText}>등록된 수확이 없습니다.</Text>
            ) : (
              <FlatList
                scrollEnabled={false}
                data={[...harvests].sort(
                  (a, b) =>
                    new Date(b.harvestDate).getTime() -
                    new Date(a.harvestDate).getTime()
                )}
                keyExtractor={(item) => item.id}
                renderItem={renderHarvestItem}
              />
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#2196F3',
  },
  tabText: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#2196F3',
  },
  content: {
    flex: 1,
    padding: 12,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  addButtonText: {
    color: '#2196F3',
    fontSize: 13,
    fontWeight: '500',
  },
  itemCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  itemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
  },
  itemDate: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },
  itemAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  photoIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  photoText: {
    fontSize: 10,
    color: '#2196F3',
  },
  revenueInfo: {
    alignItems: 'flex-end',
  },
  revenueLabel: {
    fontSize: 10,
    color: '#888',
  },
  revenueAmount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8BC34A',
    marginTop: 2,
  },
  expenseSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    paddingVertical: 40,
    fontSize: 13,
  },
});
