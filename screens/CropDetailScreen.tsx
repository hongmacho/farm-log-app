import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { useFarmStore } from '../lib/store/farmStore';

export default function CropDetailScreen({ route }: any) {
  const { cropId } = route.params;
  const crops = useFarmStore((state) => state.crops);
  const tasks = useFarmStore((state) => state.tasks);
  const expenses = useFarmStore((state) => state.expenses);
  const harvests = useFarmStore((state) => state.harvests);

  const crop = crops.find((c) => c.id === cropId);
  const cropTasks = tasks.filter((t) => t.cropId === cropId);
  const cropExpenses = expenses.filter((e) => e.cropId === cropId);
  const cropHarvests = harvests.filter((h) => h.cropId === cropId);

  const totalExpense = cropExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalRevenue = cropHarvests.reduce((sum, h) => sum + (h.actualRevenue || h.estimatedRevenue || 0), 0);

  if (!crop) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>작물을 찾을 수 없습니다.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>기본 정보</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>작물명</Text>
          <Text style={styles.value}>{crop.name}</Text>
        </View>
        {crop.plantingDate && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>파종 날짜</Text>
            <Text style={styles.value}>{crop.plantingDate}</Text>
          </View>
        )}
        {crop.expectedHarvestDate && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>예상 수확 날짜</Text>
            <Text style={styles.value}>{crop.expectedHarvestDate}</Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Text style={styles.label}>재배 면적</Text>
          <Text style={styles.value}>{crop.area} 헥타르</Text>
        </View>
        {crop.variety && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>품종</Text>
            <Text style={styles.value}>{crop.variety}</Text>
          </View>
        )}
        {crop.notes && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>메모</Text>
            <Text style={styles.value}>{crop.notes}</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>통계</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>작업 수</Text>
          <Text style={styles.value}>{cropTasks.length}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>비용 항목</Text>
          <Text style={styles.value}>{cropExpenses.length}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>수확 기록</Text>
          <Text style={styles.value}>{cropHarvests.length}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>총 비용</Text>
          <Text style={styles.value}>₩{totalExpense.toLocaleString()}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>총 수익</Text>
          <Text style={[styles.value, { color: '#8BC34A' }]}>₩{totalRevenue.toLocaleString()}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>순익</Text>
          <Text
            style={[
              styles.value,
              { color: totalRevenue - totalExpense >= 0 ? '#8BC34A' : '#F44336' },
            ]}
          >
            ₩{(totalRevenue - totalExpense).toLocaleString()}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  section: {
    padding: 16,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#FFF',
    borderRadius: 8,
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    paddingVertical: 40,
    fontSize: 13,
  },
});
