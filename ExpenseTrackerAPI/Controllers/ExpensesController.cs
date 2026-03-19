using Microsoft.AspNetCore.Mvc;
using ExpenseTrackerAPI.Models;
using ExpenseTrackerAPI.Services;

namespace ExpenseTrackerAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ExpensesController : ControllerBase
    {
        private readonly IExpenseService _expenseService;

        public ExpensesController(IExpenseService expenseService)
        {
            _expenseService = expenseService;
        }

        // GET: api/expenses
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Expense>>> GetExpenses()
        {
            var expenses = await _expenseService.GetAllExpensesAsync();
            return Ok(expenses);
        }

        // GET: api/expenses/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Expense>> GetExpense(int id)
        {
            var expense = await _expenseService.GetExpenseByIdAsync(id);
            if (expense == null)
                return NotFound(new { message = $"Expense with ID {id} not found." });

            return Ok(expense);
        }

        // POST: api/expenses
        [HttpPost]
        public async Task<ActionResult<Expense>> CreateExpense([FromBody] Expense expense)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var createdExpense = await _expenseService.CreateExpenseAsync(expense);
            return CreatedAtAction(nameof(GetExpense), new { id = createdExpense.ExpenseId }, createdExpense);
        }

        // PUT: api/expenses/5
        [HttpPut("{id}")]
        public async Task<ActionResult<Expense>> UpdateExpense(int id, [FromBody] Expense expense)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var updatedExpense = await _expenseService.UpdateExpenseAsync(id, expense);
            if (updatedExpense == null)
                return NotFound(new { message = $"Expense with ID {id} not found." });

            return Ok(updatedExpense);
        }

        // DELETE: api/expenses/5
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteExpense(int id)
        {
            var result = await _expenseService.DeleteExpenseAsync(id);
            if (!result)
                return NotFound(new { message = $"Expense with ID {id} not found." });

            return NoContent();
        }

        // GET: api/expenses/monthly-summary
        [HttpGet("monthly-summary")]
        public async Task<ActionResult<IEnumerable<MonthlySummary>>> GetMonthlySummary()
        {
            var summary = await _expenseService.GetMonthlySummaryAsync();
            return Ok(summary);
        }

        // GET: api/expenses/category-summary
        [HttpGet("category-summary")]
        public async Task<ActionResult<IEnumerable<CategorySummary>>> GetCategorySummary()
        {
            var summary = await _expenseService.GetCategorySummaryAsync();
            return Ok(summary);
        }

        // GET: api/expenses/dashboard
        [HttpGet("dashboard")]
        public async Task<ActionResult<DashboardSummary>> GetDashboard()
        {
            var dashboard = await _expenseService.GetDashboardSummaryAsync();
            return Ok(dashboard);
        }
    }
}
