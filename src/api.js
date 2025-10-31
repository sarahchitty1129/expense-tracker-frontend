// Import the axios library, which lets us make HTTP requests
import axios from 'axios';

// Create an axios instance with a base URL and default headers.
// This means every request we make using 'apiClient' will send to 'http://localhost:8000' and use JSON.
const apiClient = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Get expenses from the server.
 * Optionally, you can filter by category.
 *
 * @param {string} category - (Optional) The category to filter expenses by
 * @returns {Promise<Array>} - Returns a promise that resolves to the list of expenses
 */
export async function getExpenses(category) {
  try {
    // If a category is provided, include it in the query params. Otherwise, send no params.
    const params = category ? { category } : {};
    // Make a GET request to '/expenses', passing params if present.
    const response = await apiClient.get('/expenses', { params });
    // Return the data part of the response. This should be the list of expenses.
    return response.data;
  } catch (error) {
    // If there's an error (like network failure or server error), log it for debugging
    console.error('Error fetching expenses:', error);
    // Re-throw the error so the function that called getExpenses can handle it if needed
    throw error;
  }
}

/**
/**
 * Create a new expense by sending it to the server.
 *
 * @param {Object} expenseData - The details for the new expense (must include a "date" field from the form)
 * @returns {Promise<Object>} - Returns a promise that resolves to the created expense object.
 * Note: The "date" field is required and should be provided by the form.
 */
export async function createExpense(expenseData) {
  try {
    // Make a POST request to '/expenses' with the expense data in the request body.
    const response = await apiClient.post('/expenses', expenseData);
    // Return the data part of the response. This should be the created expense.
    return response.data;
  } catch (error) {
    // Log errors for visibility while developing or debugging.
    console.error('Error creating expense:', error);
    // Re-throw the error so upstream code can manage it.
    throw error;
  }
}

export async function deleteExpense(expenseId) {
  try {
    const response = await apiClient.delete(`/expenses/${expenseId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
}

