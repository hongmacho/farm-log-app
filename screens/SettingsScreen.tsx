import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Text, Pressable, Alert } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useSQLiteContext } from 'expo-sqlite';
import { useFarmStore } from '../lib/store/farmStore';

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const [language, setLanguage] = useState('ko');

  const handleResetData = () => {
    Alert.alert('모든 데이터 삭제', '정말로 모든 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.', [
      { text: '취소', onPress: () => {} },
      {
        text: '삭제',
        onPress: async () => {
          try {
            await db.execAsync(`
              DELETE FROM harvests;
              DELETE FROM expenses;
              DELETE FROM tasks;
              DELETE FROM crops;
              DELETE FROM syncQueue;
            `);
            Alert.alert('완료', '모든 데이터가 삭제되었습니다.');
          } catch (error) {
            Alert.alert('오류', 'Failed to reset data');
          }
        },
      },
    ]);
  };

  const handleBackup = async () => {
    try {
      const crops = await db.getAllAsync('SELECT * FROM crops');
      const tasks = await db.getAllAsync('SELECT * FROM tasks');
      const expenses = await db.getAllAsync('SELECT * FROM expenses');
      const harvests = await db.getAllAsync('SELECT * FROM harvests');

      const backup = {
        timestamp: new Date().toISOString(),
        crops,
        tasks,
        expenses,
        harvests,
      };

      const backupJson = JSON.stringify(backup, null, 2);
      Alert.alert(
        '백업',
        `백업 파일 크기: ${(backupJson.length / 1024).toFixed(2)} KB\n\n백업이 준비되었습니다. (실제 저장은 v1.1에서 구현)`
      );
    } catch (error) {
      Alert.alert('오류', 'Failed to backup data');
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Basic Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>기본 설정</Text>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>언어</Text>
          <View style={styles.settingValue}>
            <Text>한국어</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </View>
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>통화</Text>
          <View style={styles.settingValue}>
            <Text>KRW (원)</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </View>
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>기본 단위</Text>
          <View style={styles.settingValue}>
            <Text>kg</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </View>
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>테마</Text>
          <View style={styles.settingValue}>
            <Text>라이트</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#888" />
          </View>
        </View>
      </View>

      {/* Data Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>데이터 관리</Text>

        <Pressable style={styles.actionButton} onPress={handleBackup}>
          <MaterialCommunityIcons name="cloud-upload" size={20} color="#2196F3" />
          <Text style={styles.actionButtonText}>JSON 내보내기 (백업)</Text>
        </Pressable>

        <Pressable style={styles.actionButton} onPress={() => {}}>
          <MaterialCommunityIcons name="cloud-download" size={20} color="#4CAF50" />
          <Text style={styles.actionButtonText}>JSON 가져오기 (복원)</Text>
        </Pressable>

        <Pressable style={[styles.actionButton, styles.dangerButton]} onPress={handleResetData}>
          <MaterialCommunityIcons name="trash-can" size={20} color="#F44336" />
          <Text style={[styles.actionButtonText, { color: '#F44336' }]}>모든 데이터 삭제</Text>
        </Pressable>
        <Text style={styles.warningText}>⚠️ 되돌릴 수 없습니다</Text>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>정보</Text>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>앱 버전</Text>
          <Text style={styles.settingValue}>1.0.0</Text>
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>빌드 번호</Text>
          <Text style={styles.settingValue}>2026.06.001</Text>
        </View>

        <Pressable style={styles.linkButton}>
          <Text style={styles.linkButtonText}>개인정보 처리방침</Text>
          <MaterialCommunityIcons name="open-in-new" size={16} color="#2196F3" />
        </Pressable>

        <Pressable style={styles.linkButton}>
          <Text style={styles.linkButtonText}>이용약관</Text>
          <MaterialCommunityIcons name="open-in-new" size={16} color="#2196F3" />
        </Pressable>
      </View>

      {/* Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>고객 지원</Text>

        <Pressable style={styles.linkButton}>
          <MaterialCommunityIcons name="email" size={20} color="#2196F3" />
          <Text style={styles.linkButtonText}>피드백 보내기</Text>
        </Pressable>

        <Pressable style={styles.linkButton}>
          <MaterialCommunityIcons name="bug" size={20} color="#2196F3" />
          <Text style={styles.linkButtonText}>버그 리포트</Text>
        </Pressable>

        <Pressable style={styles.linkButton}>
          <MaterialCommunityIcons name="help-circle" size={20} color="#2196F3" />
          <Text style={styles.linkButtonText}>FAQ</Text>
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
  section: {
    marginTop: 12,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    paddingHorizontal: 0,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  settingLabel: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  settingValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    color: '#888',
    fontSize: 13,
  },
  actionButton: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  dangerButton: {
    borderWidth: 1,
    borderColor: '#F44336',
  },
  actionButtonText: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: '500',
  },
  warningText: {
    fontSize: 11,
    color: '#F44336',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  linkButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  linkButtonText: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: '500',
  },
});
