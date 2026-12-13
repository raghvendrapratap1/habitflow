import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { logout } from '../auth/authSlice';

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

export const fetchHabits = createAsyncThunk('habits/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return (await api.get('/habits')).data.habits;
  } catch (e) {
    return rejectWithValue(getErrorMessage(e, 'Failed to fetch habits'));
  }
});

export const createHabit = createAsyncThunk('habits/create', async (data, { rejectWithValue }) => {
  try {
    return (await api.post('/habits', data)).data.habit;
  } catch (e) {
    return rejectWithValue(getErrorMessage(e, 'Failed to create habit'));
  }
});

export const updateHabit = createAsyncThunk('habits/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    return (await api.put(`/habits/${id}`, data)).data.habit;
  } catch (e) {
    return rejectWithValue(getErrorMessage(e, 'Failed to update habit'));
  }
});

export const deleteHabit = createAsyncThunk('habits/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/habits/${id}`);
    return id;
  } catch (e) {
    return rejectWithValue(getErrorMessage(e, 'Failed to delete habit'));
  }
});

const habitsSlice = createSlice({
  name: 'habits',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHabits.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchHabits.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchHabits.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(createHabit.fulfilled, (s, a) => { s.items.unshift(a.payload); })
      .addCase(updateHabit.fulfilled, (s, a) => {
        s.items = s.items.map((h) => (h._id === a.payload._id ? a.payload : h));
      })
      .addCase(deleteHabit.fulfilled, (s, a) => {
        s.items = s.items.filter((h) => h._id !== a.payload);
      })
      .addCase(logout, (s) => {
        s.items = [];
        s.loading = false;
        s.error = null;
      });
  },
});

export default habitsSlice.reducer;