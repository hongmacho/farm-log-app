import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, TextInput, Pressable, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useSQLiteContext } from 'expo-sqlite';
import { useFarmStore } from '../lib/store/farmStore';
import { TaskService } from '../lib/services/taskService';
import * as Location from 'expo-location';

const TASK_TYPES = ['planting', 'fertilizing', 'spraying', 'weeding', 'harvesting', 'other'];
const TASK_TYPE_LABELS = {
  planting: '파종',
  fertilizing: '시비',
  spraying: '살포',
  weeding: '제초',
  harvesting: '수확',
  other: '기타',
};

export default function TaskCreateScreen({ navigation }: any) {
  const db = useSQLiteContext();
  const { crops, addTask } = useFarmStore((state) => ({
    crops: state.crops,
    addTask: state.addTask,
  }));

  const [cropId, setCropId] = useState(crops[0]?.id || '');
  const [taskType, setTaskType] = useState<'planting' | 'fertilizing' | 'spraying' | 'weeding' | 'harvesting' | 'other'>('planting');
  const [taskDate, setTaskDate] = useState(new Date().toISOString().split('T')[0]);
  const [taskTime, setTaskTime] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(`${loc.coords.latitude},${loc.coords.longitude}`);
      }
    } catch (error) {
      // Location permission denied or not available
    }
  };

  const handleCreate = async () => {
    if (!cropId) {
      Alert.alert('오류', '작물을 선택하세요.');
      return;
    }

    try {
      setLoading(true);
      const taskService = new TaskService(db);
      const task = await taskService.createTask({
        cropId,
        taskType,
        taskDate,
        taskTime: taskTime || undefined,
        location: location || undefined,
        notes: notes || undefined,
      });

      addTask(task);
      Alert.alert('성공', '작업이 기록되었습니다.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('오류', error instanceof Error ? error.message : 'Failed to create task');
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
          <Text style={styles.label}>작업 유형 *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={taskType}
              onValueChange={(value: any) => setTaskType(value as any)}
              enabled={!loading}
            >
              {TASK_TYPES.map((type) => (
                <Picker.Item
                  key={type}
                  label={TASK_TYPE_LABELS[type as keyof typeof TASK_TYPE_LABELS]}
                  value={type}
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>작업 날짜 *</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={taskDate}
            onChangeText={setTaskDate}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>시간</Text>
          <TextInput
            style={styles.input}
            placeholder="HH:MM"
            value={taskTime}
            onChangeText={setTaskTime}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>위치 (GPS)</Text>
          <TextInput
            style={styles.input}
            placeholder="위도,경도"
            value={location}
            onChangeText={setLocation}
            editable={!loading}
          />
          <Pressable onPress={getLocation} style={styles.gpsButton}>
            <Text style={styles.gpsButtonText}>GPS 다시 수집</Text>
          </Pressable>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>메모</Text>
          <TextInput
            style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
            placeholder="작업 세부 내용"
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
          <Text style={styles.submitButtonText}>{loading ? '저장 중...' : '작업 기록'}</Text>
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
  gpsButton: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#E3F2FD',
    borderRadius: 6,
  },
  gpsButtonText: {
    color: '#2196F3',
    fontSize: 12,
    fontWeight: '500',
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
