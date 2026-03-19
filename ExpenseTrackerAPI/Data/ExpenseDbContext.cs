using Microsoft.EntityFrameworkCore;
using ExpenseTrackerAPI.Models;

namespace ExpenseTrackerAPI.Data
{
    public class ExpenseDbContext : DbContext
    {
        public ExpenseDbContext(DbContextOptions<ExpenseDbContext> options) : base(options) { }

        public DbSet<Expense> Expenses { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Expense>(entity =>
            {
                entity.HasKey(e => e.ExpenseId);
                entity.Property(e => e.Amount).HasColumnType("decimal(18,2)");
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Category).IsRequired().HasMaxLength(100);
            });

            // Seed some sample data
            modelBuilder.Entity<Expense>().HasData(
                new Expense { ExpenseId = 1, Title = "Grocery Shopping", Category = "Food", Amount = 85.50m, Date = new DateTime(2026, 1, 5) },
                new Expense { ExpenseId = 2, Title = "Electric Bill", Category = "Utilities", Amount = 120.00m, Date = new DateTime(2026, 1, 10) },
                new Expense { ExpenseId = 3, Title = "Netflix Subscription", Category = "Entertainment", Amount = 15.99m, Date = new DateTime(2026, 1, 15) },
                new Expense { ExpenseId = 4, Title = "Gas Station", Category = "Transport", Amount = 45.00m, Date = new DateTime(2026, 1, 20) },
                new Expense { ExpenseId = 5, Title = "Restaurant Dinner", Category = "Food", Amount = 65.00m, Date = new DateTime(2026, 2, 3) },
                new Expense { ExpenseId = 6, Title = "Gym Membership", Category = "Health", Amount = 30.00m, Date = new DateTime(2026, 2, 5) },
                new Expense { ExpenseId = 7, Title = "Phone Bill", Category = "Utilities", Amount = 55.00m, Date = new DateTime(2026, 2, 10) },
                new Expense { ExpenseId = 8, Title = "Book Purchase", Category = "Education", Amount = 25.99m, Date = new DateTime(2026, 2, 15) },
                new Expense { ExpenseId = 9, Title = "Coffee Supplies", Category = "Food", Amount = 18.50m, Date = new DateTime(2026, 3, 1) },
                new Expense { ExpenseId = 10, Title = "Uber Rides", Category = "Transport", Amount = 42.00m, Date = new DateTime(2026, 3, 5) },
                new Expense { ExpenseId = 11, Title = "Movie Tickets", Category = "Entertainment", Amount = 28.00m, Date = new DateTime(2026, 3, 8) },
                new Expense { ExpenseId = 12, Title = "Water Bill", Category = "Utilities", Amount = 35.00m, Date = new DateTime(2026, 3, 12) }
            );
        }
    }
}
