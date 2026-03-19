import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense.service';
import { Expense } from '../../models/expense.model';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './expense-list.component.html',
  styleUrls: ['./expense-list.component.css']
})
export class ExpenseListComponent implements OnInit {
  expenses: Expense[] = [];
  filteredExpenses: Expense[] = [];
  isLoading = true;
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [];
  deleteConfirmId: number | null = null;

  constructor(private expenseService: ExpenseService) {}

  ngOnInit(): void {
    this.loadExpenses();
  }

  loadExpenses(): void {
    this.isLoading = true;
    this.expenseService.getExpenses().subscribe({
      next: (data) => {
        this.expenses = data;
        this.filteredExpenses = data;
        this.categories = [...new Set(data.map(e => e.category))];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  filterExpenses(): void {
    this.filteredExpenses = this.expenses.filter(e => {
      const matchesSearch = !this.searchTerm || 
        e.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        e.category.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesCategory = !this.selectedCategory || e.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }

  confirmDelete(id: number): void {
    this.deleteConfirmId = id;
  }

  cancelDelete(): void {
    this.deleteConfirmId = null;
  }

  deleteExpense(id: number): void {
    this.expenseService.deleteExpense(id).subscribe({
      next: () => {
        this.expenses = this.expenses.filter(e => e.expenseId !== id);
        this.filterExpenses();
        this.deleteConfirmId = null;
      }
    });
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'Food': '#f59e0b',
      'Transport': '#3b82f6',
      'Utilities': '#10b981',
      'Entertainment': '#ec4899',
      'Health': '#ef4444',
      'Education': '#8b5cf6',
      'Shopping': '#f97316',
      'Other': '#6b7280'
    };
    return colors[category] || '#6b7280';
  }

  getTotalAmount(): number {
    return this.filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  }
}
