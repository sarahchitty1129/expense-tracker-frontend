import React, { useState, useEffect } from 'react';
import { getExpenses, createExpense, deleteExpense } from './api';

// We define the list of possible categories as a constant array.
// This allows us to use these categories in multiple places without repeating the values.
const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Other'];

function App() {
  /**
   * State Setup
   * We use React's useState hook to create state variables for everything our app needs to track.
   */
  
  // 'expenses' will store all the expenses we fetch from the backend.
  // 'setExpenses' is the function we'll use to update the expenses list.
  const [expenses, setExpenses] = useState([]);
  
  // 'loading' tells us whether we are waiting for a server response.
  // This is helpful for showing loading spinners or disabling inputs while data loads.
  const [loading, setLoading] = useState(false);
  
  // 'error' will hold any error message if something goes wrong when talking to the backend.
  const [error, setError] = useState(null);

  // This state determines which category to show in the expenses table.
  // 'All' means no filter, otherwise we just show that category.
  const [filterCategory, setFilterCategory] = useState('All');



  /**
   * This state holds the current values of our "Add New Expense" form.
   * We use controlled inputs, so the form always reflects these values.
   */
  const [newExpense, setNewExpense] = useState({
    title: '',        // Title of the expense
    amount: '',       // Amount (as string; we'll convert to number later)
    category: 'Food', // By default, new expenses are in the 'Food' category
    description: '',  // Description (optional)
    date: new Date().toISOString().split('T')[0], // Date (defaults to today)
  });

  /**
   * useEffect for Fetching Expenses
   * This effect runs every time 'filterCategory' changes (including on first render).
   * Its job is to ask the backend for the relevant expenses — either all, or filtered by category.
   */
  useEffect(() => {
    // This async function fetches data from the API.
    async function fetchData() {
      setLoading(true);    // Start by showing the loading indicator.
      setError(null);      // Clear any previous error.
      try {
        // If the filter is set to 'All', we don't pass any category to the API (so we get all expenses).
        // If a category is chosen, we pass it as a parameter to only get expenses for that category.
        const cat = filterCategory === 'All' ? undefined : filterCategory;
        const data = await getExpenses(cat); // Get expenses from backend
        setExpenses(data);                   // Save them in state
      } catch (err) {
        // If anything goes wrong (request fails or server returns error), we show a message.
        setError('Failed to load expenses');
      }
      setLoading(false);   // Data fetching is done (whether it succeeded or failed)
    }

    // We call the fetchData function right away.
    fetchData();
    // The effect will run again if filterCategory changes.
  }, [filterCategory]);

  /**
   * This function is called when the user picks a different category in the dropdown.
   * It sets the filterCategory, which triggers the useEffect above to fetch new data.
   */
  function handleFilterChange(e) {
    setFilterCategory(e.target.value);
  }


  /**
   * handleInputChange: Keeps form fields in sync with newExpense state.
   * It works for all inputs using their 'name' attribute.
   */
  function handleInputChange(e) {
    const { name, value } = e.target; // Get the field name and new value
    setNewExpense((prev) => ({
      ...prev,              // Copy over the previous values
      [name]: value,        // Only update the changed field
    }));
  }

    // Function to handle deleting an expense by id
    async function handleDeleteExpense(expenseId) {
      // Optional: confirm deletion
      if (!window.confirm('Are you sure you want to delete this expense?')) {
        return;
      }
      setLoading(true);
      setError(null);
      try {
        await deleteExpense(expenseId);
        // Remove deleted expense from state (supporting both "id" and "_id" keys)
        setExpenses((prev) => prev.filter((exp) => exp.id !== expenseId && exp._id !== expenseId));
      } catch (err) {
        setError('Failed to delete expense');
      }
      setLoading(false);
    }

  /**
   * This function is called when the "Add New Expense" form is submitted.
   * It tries to create a new expense on the backend, then refreshes the expense list.
   */
  async function handleFormSubmit(e) {
    e.preventDefault();   // Stop the browser from reloading the page by default
    setError(null);       // Clear any existing error
    setLoading(true);     // Show loading indicator

    // Prepare the data for the backend:
    // - Copy all current form values
    // - Convert the 'amount' field from string to a float (number)
    const payload = {
      ...newExpense,
      amount: parseFloat(newExpense.amount),
      date: newExpense.date, // Include the date from the form
    };

    try {
      // Send the new expense to the backend.
      await createExpense(payload);
      // Afterwards, fetch the expenses again to refresh the table.
      const cat = filterCategory === 'All' ? undefined : filterCategory;
      const data = await getExpenses(cat);
      setExpenses(data);
      // Reset the form back to its initial blank state.
      setNewExpense({
        title: '',
        amount: '',
        category: 'Food',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
    } catch (err) {
      // If something goes wrong (e.g., validation fails), show an error.
      setError('Failed to add expense');
    }
    setLoading(false); // Done adding
  }

  /**
   * formatCurrency: Converts a number into a pretty USD currency string.
   * Example: 1234.5 -> "$1,234.50"
   */
  function formatCurrency(amount) {
    return amount
      ? amount.toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
        })
      : '';
  }

  /**
   * formatDate: Turns a date string into something more readable like "Feb 10, 2024".
   * If it can't parse the date, just returns what it got.
   */
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  /**
   * JSX: The main return value defines what appears onscreen.
   * We use lots of comments below to explain each part.
   */
  return (
    <div className="container">
      <h1>Expense Tracker</h1>

      {/* FILTER DROPDOWN: Lets user pick a category to filter expenses by */}
      <div>
        <label>
          Filter by Category:{' '}
          {/* When user selects a value, we call handleFilterChange above */}
          <select value={filterCategory} onChange={handleFilterChange}>
            {/* "All" option will show all expenses; rest come from CATEGORIES constant */}
            <option value="All">All</option>
            {CATEGORIES.map((cat) => (
              <option value={cat} key={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* LOADING STATE: Show when waiting for data from the server */}
      {loading && <p>Loading...</p>}
      {/* ERROR STATE: Show error messages (if any) */}
      {error && (
        <p style={{ color: 'red' }}>
          {error}
        </p>
      )}

      {/* EXPENSES TABLE: Shows the list of expenses in a table format */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1.5rem' }}>
        <thead>
          <tr>
            {/* Table Headers: Column titles */}
            <th style={{ borderBottom: '1px solid #e0e0e0', textAlign: 'left'}}>Title</th>
            <th style={{ borderBottom: '1px solid #e0e0e0', textAlign: 'right'}}>Amount</th>
            <th style={{ borderBottom: '1px solid #e0e0e0', textAlign: 'left'}}>Category</th>
            <th style={{ borderBottom: '1px solid #e0e0e0', textAlign: 'left'}}>Date</th>
            <th style={{ borderBottom: '1px solid #e0e0e0', textAlign: 'left'}}>Description</th>
            <th style={{ borderBottom: '1px solid #e0e0e0', textAlign: 'center'}}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {/* If there are no expenses to show, display "No expenses found" */}
          {expenses.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', padding: '1rem' }}>No expenses found.</td>
            </tr>
          ) : (
            <>
              {/* Otherwise, create a table row for each expense */}
              {expenses.map((expense) => (
                // Use a unique key for each row (id, _id if present, otherwise Math.random() as last resort)
                <tr key={expense.id || expense._id || Math.random()}>
                  <td>{expense.title}</td>
                  {/* Format amount as currency and align right for readability */}
                  <td style={{ textAlign: 'right' }}>{formatCurrency(expense.amount)}</td>
                  <td>{expense.category}</td>
                  {/* Format date to a readable string */}
                  <td>{formatDate(expense.date)}</td>
                  <td>{expense.description}</td>
                  <td>
                    <button onClick={() => handleDeleteExpense(expense.id || expense._id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {/* Row showing the total of all displayed expenses */}
              <tr>
                <td style={{ fontWeight: 'bold' }}>Total</td>
                <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                  {formatCurrency(expenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0))}
                </td>
                <td colSpan={4}></td>
              </tr>
            </>
          )}
        </tbody>
      </table>
      {/* VALIDATION ERRORS: Only show after submit attempt and if any validation fails */}
      {error === 'Failed to add expense' && (
        <>
          {newExpense.amount !== "" && parseFloat(newExpense.amount) < 0 && (
            <p style={{ color: 'red', marginTop: '1rem' }}>
              Amount must not be negative.
            </p>
          )}
          {newExpense.title !== undefined && newExpense.title.trim() === "" && (
            <p style={{ color: 'red', marginTop: '1rem' }}>
              Title cannot be empty.
            </p>
          )}
        </>
      )}

      {/* NEW EXPENSE FORM: Lets users add expenses */}
      <form onSubmit={handleFormSubmit} style={{ marginTop: '2rem' }}>
        <h2>Add New Expense</h2>
        <div>
          <label>
            Title:
            <input
              name="title"
              value={newExpense.title}
              onChange={handleInputChange}
              required
              type="text"
              placeholder="e.g. Groceries"
              disabled={loading}
            />
          </label>
        </div>
        <div>
          <label>
            Amount:
            <input
              name="amount"
              value={newExpense.amount}
              onChange={handleInputChange}
              required
              type="number"
              min="0.01"
              step="0.01"
              placeholder="e.g. 12.50"
              disabled={loading}
            />
          </label>
        </div>
        <div>
          <label>
            Category:
            <select
              name="category"
              value={newExpense.category}
              onChange={handleInputChange}
              required
              disabled={loading}
            >
              {CATEGORIES.map((cat) => (
                <option value={cat} key={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div>
          <label>
            Date:
            <input
              name="date"
              value={newExpense.date}
              onChange={handleInputChange}
              required
              type="date"
              disabled={loading}
            />
          </label>
        </div>
        <div>
          <label>
            Description:
            <input
              name="description"
              value={newExpense.description}
              onChange={handleInputChange}
              type="text"
              placeholder="Optional"
              disabled={loading}
            />
          </label>
        </div>
        {/* Button is disabled while loading (so user can't submit twice) */}
        <button type="submit" disabled={loading}>
          {loading ? 'Adding...' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
}

// We export our App component so it can be rendered by ReactDOM in index.js
export default App;

