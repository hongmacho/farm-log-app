import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Text, TextInput, Pressable, Alert } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFarmStore } from '../lib/store/farmStore';
import { CropService } from '../lib/services/cropService';

export default function CropCreateScreen({ navigation }: any) {
  const db = useSQLiteContext();
  const addCrop = useFarmStore((state) => state.addCrop);
  const [name, setName] = useState('');
  const [plantingDate, setPlantingDate] = useState('');
  const [expectedHarvestDate, setExpectedHarvestDate] = useState('');
  const [area, setArea] = useState('');
  const [variety, setVariety] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('오류', '작물명을 입력하세요.');
      return;
    }

    try {
      setLoading(true);
      const cropService = new CropService(db);
      const crop = await cropService.createCrop({
        name: name.trim(),
        plantingDate: plantingDate || null,
        expectedHarvestDate: expectedHarvestDate || null,
        area: area ? parseFloat(area) : 0,
        variety: variety || undefined,
        notes: notes || undefined,
      });

      addCrop(crop);
      Alert.alert('성공', '작물이 등록되었습니다.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('오류', error instanceof Error ? error.message : 'Failed to create crop');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>작물명 *</Text>
          <TextInput
            style={styles.input}
            placeholder="예: 배추, 벼, 상추"
            value={name}
            onChangeText={setName}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>파종 날짜</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={plantingDate}
            onChangeText={setPlantingDate}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>예상 수확 날짜</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={expectedHarvestDate}
            onChangeText={setExpectedHarvestDate}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>재배 면적 (헥타르)</Text>
          <TextInput
            style={styles.input}
            placeholder="0.5"
            value={area}
            onChangeText={setArea}
            keyboardType="decimal-pad"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>품종</Text>
          <TextInput
            style={styles.input}
            placeholder="예: 신계품종"
            value={variety}
            onChangeText={setVariety}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>메모</Text>
          <TextInput
            style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
            placeholder="기타 정보를 입력하세요."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            editable={!loading}
          />
        </View>

        <Pressable
          style={[styles.submitButton, { opacity: loading ? 0.6 : 1 }]}
          onPress={handleCreate}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>{loading ? '저장 중...' : '작물 등록'}</Text>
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
    backgroundColor: '#2196F3',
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
