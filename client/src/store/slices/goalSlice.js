import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchGoals = createAsyncThunk('goals/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/goals');
    return res.data.data.goals;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const createGoal = createAsyncThunk('goals/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/goals', data);
    return res.data.data.goal;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const contributeToGoal = createAsyncThunk('goals/contribute', async ({ id, amount }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/goals/${id}/contribute`, { amount });
    return res.data.data.goal;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const deleteGoal = createAsyncThunk('goals/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/goals/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err);
  }
});

const goalSlice = createSlice({
  name: 'goals',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGoals.pending, (state) => { state.loading = true; })
      .addCase(fetchGoals.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchGoals.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createGoal.fulfilled, (state, action) => { state.items.unshift(action.payload); })
      .addCase(contributeToGoal.fulfilled, (state, action) => {
        const idx = state.items.findIndex((g) => g._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteGoal.fulfilled, (state, action) => { state.items = state.items.filter((g) => g._id !== action.payload); });
  },
});

export default goalSlice.reducer;