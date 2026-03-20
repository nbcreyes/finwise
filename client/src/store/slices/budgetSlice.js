import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchBudgets = createAsyncThunk('budgets/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/budgets');
    return res.data.data.budgets;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const createBudget = createAsyncThunk('budgets/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/budgets', data);
    return res.data.data.budget;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const deleteBudget = createAsyncThunk('budgets/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/budgets/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err);
  }
});

const budgetSlice = createSlice({
  name: 'budgets',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => { state.loading = true; })
      .addCase(fetchBudgets.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchBudgets.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createBudget.fulfilled, (state, action) => { state.items.push(action.payload); })
      .addCase(deleteBudget.fulfilled, (state, action) => { state.items = state.items.filter((b) => b._id !== action.payload); });
  },
});

export default budgetSlice.reducer;