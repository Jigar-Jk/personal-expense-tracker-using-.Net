using Microsoft.EntityFrameworkCore;
using ExpenseTrackerAPI.Data;
using ExpenseTrackerAPI.Models;
using System.Globalization;

namespace ExpenseTrackerAPI.Services
{
    public class ExpenseService : IExpenseService
    {
        private readonly ExpenseDbContext _context;

        public ExpenseService(ExpenseDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Expense>> GetAllExpensesAsync()
        {
            return await _context.Expenses
                .OrderByDescending(e => e.Date)
                .ToListAsync();
        }

        public async Task<Expense?> GetExpenseByIdAsync(int id)
        {
            return await _context.Expenses.FindAsync(id);
        }

        public async Task<Expense> CreateExpenseAsync(Expense expense)
        {
            _context.Expenses.Add(expense);
            await _context.SaveChangesAsync();
            return expense;
        }

        public async Task<Expense?> UpdateExpenseAsync(int id, Expense expense)
        {
            var existingExpense = await _context.Expenses.FindAsync(id);
            if (existingExpense == null)
                return null;

            existingExpense.Title = expense.Title;
            existingExpense.Category = expense.Category;
            existingExpense.Amount = expense.Amount;
            existingExpense.Date = expense.Date;

            await _context.SaveChangesAsync();
            return existingExpense;
        }

        public async Task<bool> DeleteExpenseAsync(int id)
        {
            var expense = await _context.Expenses.FindAsync(id);
            if (expense == null)
                return false;

            _context.Expenses.Remove(expense);
            await _context.SaveChangesAsync();
            return true;
        }

      public async Task<IEnumerable<MonthlySummary>> GetMonthlySummaryAsync()
{
    var allExpenses = await _context.Expenses
        .AsNoTracking()
        .ToListAsync();

    return allExpenses
        .GroupBy(e => new { e.Date.Year, e.Date.Month })
        .Select(g => new MonthlySummary
        {
            Month = CultureInfo.CurrentCulture.DateTimeFormat
                        .GetMonthName(g.Key.Month) + " " + g.Key.Year,
            Year = g.Key.Year,
            MonthNumber = g.Key.Month,
            Total = g.Sum(e => e.Amount)
        })
        .OrderBy(s => s.Year)
        .ThenBy(s => s.MonthNumber)
        .ToList();
}

       public async Task<IEnumerable<CategorySummary>> GetCategorySummaryAsync()
{
    // Load into memory FIRST, then group in C#
    var allExpenses = await _context.Expenses
        .AsNoTracking()
        .ToListAsync();

    return allExpenses
        .GroupBy(e => e.Category)
        .Select(g => new CategorySummary
        {
            Category = g.Key,
            Total = g.Sum(e => e.Amount)
        })
        .OrderByDescending(s => s.Total)
        .ToList();
}

        public async Task<DashboardSummary> GetDashboardSummaryAsync()
        {
            var expenses = await _context.Expenses.ToListAsync();

            if (!expenses.Any())
            {
                return new DashboardSummary
                {
                    TotalExpenses = 0,
                    TotalTransactions = 0,
                    AverageExpense = 0,
                    TopCategory = "N/A"
                };
            }

            return new DashboardSummary
            {
                TotalExpenses = expenses.Sum(e => e.Amount),
                TotalTransactions = expenses.Count,
                AverageExpense = Math.Round(expenses.Average(e => e.Amount), 2),
                TopCategory = expenses
                    .GroupBy(e => e.Category)
                    .OrderByDescending(g => g.Sum(e => e.Amount))
                    .First().Key
            };
        }
    }
}
