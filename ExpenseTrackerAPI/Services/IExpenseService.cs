using ExpenseTrackerAPI.Models;

namespace ExpenseTrackerAPI.Services
{
    public interface IExpenseService
    {
        Task<IEnumerable<Expense>> GetAllExpensesAsync();
        Task<Expense?> GetExpenseByIdAsync(int id);
        Task<Expense> CreateExpenseAsync(Expense expense);
        Task<Expense?> UpdateExpenseAsync(int id, Expense expense);
        Task<bool> DeleteExpenseAsync(int id);
        Task<IEnumerable<MonthlySummary>> GetMonthlySummaryAsync();
        Task<IEnumerable<CategorySummary>> GetCategorySummaryAsync();
        Task<DashboardSummary> GetDashboardSummaryAsync();
    }
}
