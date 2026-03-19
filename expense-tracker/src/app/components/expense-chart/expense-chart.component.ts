import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ExpenseService } from '../../services/expense.service';
import { MonthlySummary, CategorySummary, DashboardSummary } from '../../models/expense.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-expense-chart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './expense-chart.component.html',
  styleUrls: ['./expense-chart.component.css']
})
export class ExpenseChartComponent implements OnInit, AfterViewInit {
  @ViewChild('monthlyChart') monthlyChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') categoryChartRef!: ElementRef<HTMLCanvasElement>;

  monthlySummary: MonthlySummary[] = [];
  categorySummary: CategorySummary[] = [];
  dashboardSummary: DashboardSummary = {
    totalExpenses: 0,
    totalTransactions: 0,
    averageExpense: 0,
    topCategory: 'N/A'
  };
  isLoading = true;
  private monthlyChart: Chart | null = null;
  private categoryChart: Chart | null = null;

  categoryColors: { [key: string]: string } = {
    'Food': '#f59e0b',
    'Transport': '#3b82f6',
    'Utilities': '#10b981',
    'Entertainment': '#ec4899',
    'Health': '#ef4444',
    'Education': '#8b5cf6',
    'Shopping': '#f97316',
    'Other': '#6b7280'
  };

  defaultColors = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe', '#f5f3ff'];

  constructor(private expenseService: ExpenseService) {}

  ngOnInit(): void {
    this.loadData();
  }

  ngAfterViewInit(): void {}

  loadData(): void {
    this.isLoading = true;
    let loaded = 0;
    const checkDone = () => {
      loaded++;
      if (loaded >= 3) {
        this.isLoading = false;
        setTimeout(() => {
          this.createMonthlyChart();
          this.createCategoryChart();
        }, 100);
      }
    };

    this.expenseService.getMonthlySummary().subscribe({
      next: (data) => { this.monthlySummary = data; checkDone(); },
      error: () => checkDone()
    });

    this.expenseService.getCategorySummary().subscribe({
      next: (data) => { this.categorySummary = data; checkDone(); },
      error: () => checkDone()
    });

    this.expenseService.getDashboardSummary().subscribe({
      next: (data) => { this.dashboardSummary = data; checkDone(); },
      error: () => checkDone()
    });
  }

  createMonthlyChart(): void {
    if (!this.monthlyChartRef || this.monthlySummary.length === 0) return;

    if (this.monthlyChart) {
      this.monthlyChart.destroy();
    }

    const ctx = this.monthlyChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.5)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.02)');

    this.monthlyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.monthlySummary.map(s => s.month),
        datasets: [{
          label: 'Monthly Spending',
          data: this.monthlySummary.map(s => s.total),
          backgroundColor: gradient,
          borderColor: '#6366f1',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(15, 15, 35, 0.95)',
            titleColor: '#ffffff',
            bodyColor: 'rgba(255,255,255,0.8)',
            borderColor: 'rgba(99, 102, 241, 0.3)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 14,
            displayColors: false,
            callbacks: {
              label: (context) => `₹${(context.parsed.y ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(255,255,255,0.04)',
            },
            ticks: {
              color: 'rgba(255,255,255,0.4)',
              font: { size: 12 },
              callback: (value) => '₹' + value
            }
          },
          x: {
            grid: { display: false },
            ticks: {
              color: 'rgba(255,255,255,0.4)',
              font: { size: 12 }
            }
          }
        }
      }
    });
  }

  createCategoryChart(): void {
    if (!this.categoryChartRef || this.categorySummary.length === 0) return;

    if (this.categoryChart) {
      this.categoryChart.destroy();
    }

    const ctx = this.categoryChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const colors = this.categorySummary.map(s =>
      this.categoryColors[s.category] || this.defaultColors[Math.floor(Math.random() * this.defaultColors.length)]
    );

    this.categoryChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.categorySummary.map(s => s.category),
        datasets: [{
          data: this.categorySummary.map(s => s.total),
          backgroundColor: colors,
          borderColor: 'rgba(15, 15, 35, 0.8)',
          borderWidth: 3,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: 'rgba(255,255,255,0.7)',
              padding: 16,
              usePointStyle: true,
              pointStyle: 'circle',
              font: { size: 12 }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(15, 15, 35, 0.95)',
            titleColor: '#ffffff',
            bodyColor: 'rgba(255,255,255,0.8)',
            borderColor: 'rgba(139, 92, 246, 0.3)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 14,
            displayColors: true,
            callbacks: {
              label: (context) => {
                const total = context.dataset.data.reduce((a: number, b: unknown) => a + (b as number), 0);
                const val = (context.parsed as number) ?? 0;
                const percentage = ((val / (total || 1)) * 100).toFixed(1);
                return ` ₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${percentage}%)`;
              }
            }
          }
        }
      }
    });
  }
}
