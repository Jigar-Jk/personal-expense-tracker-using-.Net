namespace ExpenseTrackerAPI.Models
{
    public class MonthlySummary
    {
        public string Month { get; set; } = string.Empty;
        public int Year { get; set; }
        public int MonthNumber { get; set; }
        public decimal Total { get; set; }
    }

    public class CategorySummary
    {
        public string Category { get; set; } = string.Empty;
        public decimal Total { get; set; }
    }

    public class DashboardSummary
    {
        public decimal TotalExpenses { get; set; }
        public int TotalTransactions { get; set; }
        public decimal AverageExpense { get; set; }
        public string TopCategory { get; set; } = string.Empty;
    }
}
