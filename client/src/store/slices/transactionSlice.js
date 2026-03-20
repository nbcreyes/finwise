import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { fetchDashboard } from './dashboardSlice';

export const fetchTransactions = createAsyncThunk(
  'transactions/fetch',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await api.get('/transactions', { params });
      return res.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/create',
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const res = await api.post('/transactions', data);
      dispatch(fetchDashboard());
      return res.data.data.transaction;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/update',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const res = await api.patch(`/transactions/${id}`, data);
      dispatch(fetchDashboard());
      return res.data.data.transaction;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`/transactions/${id}`);
      dispatch(fetchDashboard());
      return id;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: [],
    total: 0,
    pages: 0,
    page: 1,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => { state.loading = true; })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data.transactions;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
        state.page = action.payload.page;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.total += 1;
      })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        const idx = state.items.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t._id !== action.payload);
        state.total -= 1;
      });
  },
});

export default transactionSlice.reducer;