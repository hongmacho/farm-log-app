export class CalculationService {
  calculateRevenue(quantity: number, unitPrice: number): number {
    if (quantity < 0 || unitPrice < 0) {
      throw new Error('Quantity and unit price must be non-negative');
    }
    return Math.round(quantity * unitPrice * 100) / 100;
  }

  calculateProfit(revenue: number, expense: number): number {
    if (revenue < 0 || expense < 0) {
      throw new Error('Revenue and expense must be non-negative');
    }
    return Math.round((revenue - expense) * 100) / 100;
  }

  calculateProfitMargin(revenue: number, expense: number): number {
    if (revenue === 0) {
      return 0;
    }
    if (revenue < 0 || expense < 0) {
      throw new Error('Revenue and expense must be non-negative');
    }
    const margin = ((revenue - expense) / revenue) * 100;
    return Math.round(margin * 100) / 100;
  }

  calculateTotalExpense(expenses: number[]): number {
    return Math.round(expenses.reduce((sum, exp) => sum + (exp || 0), 0) * 100) / 100;
  }

  calculateTotalRevenue(revenues: number[]): number {
    return Math.round(revenues.reduce((sum, rev) => sum + (rev || 0), 0) * 100) / 100;
  }

  formatCurrency(amount: number, currency: string = 'KRW'): string {
    if (currency === 'KRW') {
      return new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    }
    return amount.toFixed(2);
  }

  formatPercentage(value: number): string {
    return `${Math.round(value * 100) / 100}%`;
  }
}
