import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Text, TextInput, Pressable, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useSQLiteContext } from 'expo-sqlite';
import { useFarmStore } from '../lib/store/farmStore';
import { ExpenseService } from '../lib/services/expenseService';

const EXPENSE_TYPES = ['materials', 'labor', 'fuel', 'other'];
const EXPENSE_TYPE_LABELS = {
  materials: '자재비',
  labor: '인건비',
  fuel: '유류비',
  other: '기타',
};

export default function ExpenseCreateScreen({ navigation }: any) {
  const db = useSQLiteContext();
  const { crops, addExpense } = useFarmStore((state) => ({
    crops: state.crops,
    addExpense: state.addExpense,
  }));

  const [cropId, setCropId] = useState(crops[0]?.id || '');
  const [expenseType, setExpenseType] = useState<'materials' | 'labor' | 'fuel' | 'other'>('materials');
  const [itemName, setItemName] = useState('');
  const [amount, setAmount] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!cropId) {
      Alert.alert('오류', '작물을 선택하세요.');
      return;
    }

    if (!amount.trim()) {
      Alert.alert('오류', '금액을 입력하세요.');
      return;
    }

    try {
      setLoading(true);
      const expenseService = new ExpenseService(db);
      const expense = await expenseService.createExpense({
        cropId,
        expenseType,
        itemName: itemName || undefined,
        amount: parseFloat(amount),
        quantity: quantity ? parseFloat(quantity) : undefined,
        unit: unit || undefined,
        expenseDate,
        notes: notes || undefined,
      });

      addExpense(expense);
      Alert.alert('성공', '비용이 기록되었습니다.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('오류', error instanceof Error ? error.message : 'Failed to create expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>작물 선택 *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={cropId}
              onValueChange={setCropId}
              enabled={!loading && crops.length > 0}
            >
              {crops.length === 0 && <Picker.Item label="작물 없음" value="" />}
              {crops.map((crop) => (
                <Picker.Item key={crop.id} label={crop.name} value={crop.id} />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>비용 유형 *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={expenseType}
              onValueChange={(value: any) => setExpenseType(value as any)}
              enabled={!loading}
            >
              {EXPENSE_TYPES.map((type) => (
                <Picker.Item
                  key={type}
                  label={EXPENSE_TYPE_LABELS[type as keyof typeof EXPENSE_TYPE_LABELS]}
                  value={type}
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>품목명</Text>
          <TextInput
            style={styles.input}
            placeholder="예: 비료A, 농약B"
            value={itemName}
            onChangeText={setItemName}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>금액 (원) *</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>수량</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="decimal-pad"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>단위</Text>
          <TextInput
            style={styles.input}
            placeholder="예: kg, L, 시간"
            value={unit}
            onChangeText={setUnit}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>비용 날짜 *</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={expenseDate}
            onChangeText={setExpenseDate}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>메모</Text>
          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            placeholder="비용 관련 메모"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            editable={!loading}
          />
        </View>

        <Pressable
          style={[styles.submitButton, { opacity: loading ? 0.6 : 1 }]}
          onPress={handleCreate}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>{loading ? '저장 중...' : '비용 기록'}</Text>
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
  form: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    overflow: 'hidden',
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 13,
    color: '#333',
  },
  submitButton: {
    backgroundColor: '#E91E63',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
