import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, TextInput, Pressable, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useSQLiteContext } from 'expo-sqlite';
import { useFarmStore } from '../lib/store/farmStore';
import { HarvestService } from '../lib/services/harvestService';
import * as Location from 'expo-location';

const HARVEST_UNITS = ['kg', 'pieces', 'bundle', 'box'];
const HARVEST_UNIT_LABELS = {
  kg: 'kg',
  pieces: '개',
  bundle: '대',
  box: '상자',
};

const SALE_CHANNELS = ['direct', 'wholesale', 'processing', 'other'];
const SALE_CHANNEL_LABELS = {
  direct: '직거래',
  wholesale: '도매시장',
  processing: '가공',
  other: '기타',
};

export default function HarvestCreateScreen({ navigation }: any) {
  const db = useSQLiteContext();
  const { crops, addHarvest } = useFarmStore((state) => ({
    crops: state.crops,
    addHarvest: state.addHarvest,
  }));

  const [cropId, setCropId] = useState(crops[0]?.id || '');
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<'kg' | 'pieces' | 'bundle' | 'box'>('kg');
  const [unitPrice, setUnitPrice] = useState('');
  const [estimatedRevenue, setEstimatedRevenue] = useState('');
  const [actualRevenue, setActualRevenue] = useState('');
  const [saleChannel, setSaleChannel] = useState('direct');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getLocation();
    // Calculate estimated revenue
    if (quantity && unitPrice) {
      const estimated = (parseFloat(quantity) * parseFloat(unitPrice)).toString();
      setEstimatedRevenue(estimated);
    }
  }, []);

  useEffect(() => {
    // Recalculate when quantity or unitPrice changes
    if (quantity && unitPrice) {
      const estimated = (parseFloat(quantity) * parseFloat(unitPrice)).toString();
      setEstimatedRevenue(estimated);
    }
  }, [quantity, unitPrice]);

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

    if (!quantity.trim()) {
      Alert.alert('오류', '수확량을 입력하세요.');
      return;
    }

    try {
      setLoading(true);
      const harvestService = new HarvestService(db);
      const harvest = await harvestService.createHarvest({
        cropId,
        harvestDate,
        location: location || undefined,
        quantity: parseFloat(quantity),
        unit,
        unitPrice: unitPrice ? parseFloat(unitPrice) : undefined,
        actualRevenue: actualRevenue ? parseFloat(actualRevenue) : undefined,
        saleChannel: saleChannel || undefined,
        notes: notes || undefined,
      });

      addHarvest(harvest);
      Alert.alert('성공', '수확이 기록되었습니다.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('오류', error instanceof Error ? error.message : 'Failed to create harvest');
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
          <Text style={styles.label}>수확 날짜 *</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={harvestDate}
            onChangeText={setHarvestDate}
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
          <Text style={styles.label}>수확량 *</Text>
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
          <Text style={styles.label}>단위 *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={unit}
              onValueChange={(value: any) => setUnit(value as any)}
              enabled={!loading}
            >
              {HARVEST_UNITS.map((u) => (
                <Picker.Item
                  key={u}
                  label={HARVEST_UNIT_LABELS[u as keyof typeof HARVEST_UNIT_LABELS]}
                  value={u}
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>단가 (원/단위)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            value={unitPrice}
            onChangeText={setUnitPrice}
            keyboardType="decimal-pad"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>예상 판매액 (원)</Text>
          <TextInput
            style={[styles.input, { color: '#888' }]}
            placeholder="자동 계산됨"
            value={estimatedRevenue}
            editable={false}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>실제 판매액 (원)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            value={actualRevenue}
            onChangeText={setActualRevenue}
            keyboardType="decimal-pad"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>판매 경로</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={saleChannel}
              onValueChange={(value: any) => setSaleChannel(value)}
              enabled={!loading}
            >
              {SALE_CHANNELS.map((channel) => (
                <Picker.Item
                  key={channel}
                  label={SALE_CHANNEL_LABELS[channel as keyof typeof SALE_CHANNEL_LABELS]}
                  value={channel}
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>메모</Text>
          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            placeholder="수확 관련 메모"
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
          <Text style={styles.submitButtonText}>{loading ? '저장 중...' : '수확 기록'}</Text>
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
    backgroundColor: '#8BC34A',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
