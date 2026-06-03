import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, Pressable, ActivityIndicator } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useSQLiteContext } from 'expo-sqlite';
import { useFarmStore } from '../lib/store/farmStore';
import { Report } from '../lib/types';
import { ReportService } from '../lib/services/reportService';
import { CalculationService } from '../lib/services/calculationService';

const calculationService = new CalculationService();

type PeriodType = 'monthly' | 'quarterly' | 'annual';

export default function ReportsScreen() {
  const db = useSQLiteContext();
  const { crops } = useFarmStore((state) => ({
    crops: state.crops,
  }));

  const [periodType, setPeriodType] = useState<PeriodType>('monthly');
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const reportService = new ReportService(db);

  useEffect(() => {
    loadReport();
  }, [periodType, selectedMonth]);

  const loadReport = async () => {
    try {
      setLoading(true);
      setError(null);

      let generatedReport: Report;

      if (periodType === 'monthly') {
        generatedReport = await reportService.generateMonthlyReport(selectedMonth);
      } else if (periodType === 'quarterly') {
        const year = selectedMonth.substring(0, 4);
        const month = parseInt(selectedMonth.substring(5, 7));
        const quarter = Math.ceil(month / 3);
        generatedReport = await reportService.generateQuarterlyReport(year, quarter);
      } else {
        const year = selectedMonth.substring(0, 4);
        generatedReport = await reportService.generateAnnualReport(year);
      }

      setReport(generatedReport);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const handlePreviousPeriod = () => {
    const date = new Date(selectedMonth + '-01');
    if (periodType === 'monthly') {
      date.setMonth(date.getMonth() - 1);
    } else {
      date.setFullYear(date.getFullYear() - 1);
    }
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleNextPeriod = () => {
    const date = new Date(selectedMonth + '-01');
    if (periodType === 'monthly') {
      date.setMonth(date.getMonth() + 1);
    } else {
      date.setFullYear(date.getFullYear() + 1);
    }
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const getPeriodLabel = (): string => {
    if (periodType === 'monthly') {
      return selectedMonth;
    } else if (periodType === 'quarterly') {
      const month = parseInt(selectedMonth.substring(5, 7));
      const quarter = Math.ceil(month / 3);
      return `${selectedMonth.substring(0, 4)} Q${quarter}`;
    } else {
      return selectedMonth.substring(0, 4);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Period Type Selector */}
      <View style={styles.periodTypeContainer}>
        <Pressable
          style={[styles.periodTypeButton, periodType === 'monthly' && styles.activePeriodType]}
          onPress={() => setPeriodType('monthly')}
        >
          <Text
            style={[
              styles.periodTypeText,
              periodType === 'monthly' && styles.activePeriodTypeText,
            ]}
          >
            월별
          </Text>
        </Pressable>
        <Pressable
          style={[styles.periodTypeButton, periodType === 'quarterly' && styles.activePeriodType]}
          onPress={() => setPeriodType('quarterly')}
        >
          <Text
            style={[
              styles.periodTypeText,
              periodType === 'quarterly' && styles.activePeriodTypeText,
            ]}
          >
            분기별
          </Text>
        </Pressable>
        <Pressable
          style={[styles.periodTypeButton, periodType === 'annual' && styles.activePeriodType]}
          onPress={() => setPeriodType('annual')}
        >
          <Text
            style={[
              styles.periodTypeText,
              periodType === 'annual' && styles.activePeriodTypeText,
            ]}
          >
            연년
          </Text>
        </Pressable>
      </View>

      {/* Period Navigation */}
      <View style={styles.periodNavigation}>
        <Pressable onPress={handlePreviousPeriod}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#2196F3" />
        </Pressable>
        <Text style={styles.periodLabel}>{getPeriodLabel()}</Text>
        <Pressable onPress={handleNextPeriod}>
          <MaterialCommunityIcons name="chevron-right" size={28} color="#2196F3" />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      ) : error ? (
        <Text style={styles.errorText}>Error: {error}</Text>
      ) : report ? (
        <>
          {/* Summary Statistics */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>요약 통계</Text>

            {report.crops.length === 0 ? (
              <Text style={styles.emptyText}>이 기간의 기록이 없습니다.</Text>
            ) : (
              <>
                {report.crops.map((crop) => (
                  <View key={crop.cropId} style={styles.cropSummary}>
                    <View>
                      <Text style={styles.cropSummaryName}>{crop.cropName}</Text>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>수익:</Text>
                        <Text style={styles.summaryValue}>
                          {calculationService.formatCurrency(crop.revenue, 'KRW')}
                        </Text>
                      </View>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>비용:</Text>
                        <Text style={styles.summaryValue}>
                          {calculationService.formatCurrency(crop.expense, 'KRW')}
                        </Text>
                      </View>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>순익:</Text>
                        <Text
                          style={[
                            styles.summaryValue,
                            { color: crop.profit >= 0 ? '#8BC34A' : '#F44336' },
                          ]}
                        >
                          {calculationService.formatCurrency(crop.profit, 'KRW')}
                        </Text>
                      </View>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>수익률:</Text>
                        <Text style={styles.summaryValue}>
                          {calculationService.formatPercentage(crop.profitMargin)}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}

                {/* Total Summary */}
                <View style={styles.totalSummary}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>총 수익:</Text>
                    <Text style={styles.summaryValue}>
                      {calculationService.formatCurrency(report.totalRevenue, 'KRW')}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>총 비용:</Text>
                    <Text style={styles.summaryValue}>
                      {calculationService.formatCurrency(report.totalExpense, 'KRW')}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { fontWeight: 'bold' }]}>총 순익:</Text>
                    <Text
                      style={[
                        styles.summaryValue,
                        { fontWeight: 'bold', color: report.totalProfit >= 0 ? '#8BC34A' : '#F44336' },
                      ]}
                    >
                      {calculationService.formatCurrency(report.totalProfit, 'KRW')}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { fontWeight: 'bold' }]}>평균 수익률:</Text>
                    <Text style={[styles.summaryValue, { fontWeight: 'bold' }]}>
                      {calculationService.formatPercentage(report.avgProfitMargin)}
                    </Text>
                  </View>
                </View>
              </>
            )}
          </View>

          {/* Export Options */}
          <View style={styles.section}>
            <Pressable style={styles.exportButton} onPress={() => {}}>
              <MaterialCommunityIcons name="file-document" size={20} color="#E91E63" />
              <Text style={styles.exportButtonText}>PDF 내보내기</Text>
            </Pressable>
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  periodTypeContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  periodTypeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  activePeriodType: {
    backgroundColor: '#E3F2FD',
  },
  periodTypeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#888',
  },
  activePeriodTypeText: {
    color: '#2196F3',
  },
  periodNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  periodLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    padding: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  cropSummary: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  cropSummaryName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  summaryValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  totalSummary: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    paddingVertical: 40,
    fontSize: 13,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  errorText: {
    color: '#F44336',
    textAlign: 'center',
    padding: 20,
    fontSize: 13,
  },
  exportButton: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  exportButtonText: {
    color: '#E91E63',
    fontSize: 13,
    fontWeight: '500',
  },
});
