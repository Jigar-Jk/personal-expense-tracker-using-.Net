import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ExpenseService } from '../../services/expense.service';
import { Expense } from '../../models/expense.model';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './expense-form.component.html',
  styleUrls: ['./expense-form.component.css']
})
export class ExpenseFormComponent implements OnInit {
  expense: Expense = {
    expenseId: 0,
    title: '',
    category: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0]
  };

  isEditMode = false;
  isLoading = false;

  defaultCategories = ['Food', 'Transport', 'Utilities', 'Entertainment', 'Health', 'Education', 'Shopping', 'Other'];
  customCategories: string[] = [];
  customCategoryInput: string = '';

  constructor(
    private expenseService: ExpenseService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCustomCategories();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.isLoading = true;
      this.expenseService.getExpenseById(+id).subscribe({
        next: (expense) => {
          this.expense = {
            ...expense,
            date: expense.date.split('T')[0]
          };

          if (!this.defaultCategories.includes(this.expense.category) &&
              !this.customCategories.includes(this.expense.category) &&
              this.expense.category !== 'Other') {
            this.customCategoryInput = this.expense.category;
            this.expense.category = 'Other';
          }

          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.router.navigate(['/expenses']);
        }
      });
    }
  }

  loadCustomCategories(): void {
    const savedCategories = localStorage.getItem('customCategories');
    if (savedCategories) {
      this.customCategories = JSON.parse(savedCategories);
    }
  }

  saveCustomCategories(): void {
    localStorage.setItem('customCategories', JSON.stringify(this.customCategories));
  }

  removeCustomCategory(category: string, event: Event): void {
    event.stopPropagation();
    event.preventDefault();

    this.customCategories = this.customCategories.filter(c => c !== category);
    this.saveCustomCategories();

    if (this.expense.category === category) {
      this.expense.category = '';
    }
  }

  onSubmit(): void {
    let finalCategory = this.expense.category;
    if (this.expense.category === 'Other' && this.customCategoryInput.trim() !== '') {
      finalCategory = this.customCategoryInput.trim();

      if (!this.defaultCategories.includes(finalCategory) && !this.customCategories.includes(finalCategory)) {
        this.customCategories.push(finalCategory);
        this.saveCustomCategories();
      }
    }

    if (!this.expense.title || !finalCategory || !this.expense.amount || !this.expense.date) {
      return;
    }

    const expenseToSave = { ...this.expense, category: finalCategory };
    this.isLoading = true;

    if (this.isEditMode) {
      this.expenseService.updateExpense(this.expense.expenseId, expenseToSave).subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigate(['/expenses']);
        },
        error: () => {
          this.isLoading = false;
        }
      });
    } else {
      this.expenseService.createExpense(expenseToSave).subscribe({
        next: () => {
          this.isLoading = false;
          this.router.navigate(['/expenses']);
        },
        error: () => {
          this.isLoading = false;
        }
      });
    }
  }
}
