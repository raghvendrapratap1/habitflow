import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { logout } from '../auth/authSlice';

export const fetchLogs = createAsyncThunk(
  'logs/fetchByHabit',
  async (habitId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/logs/${habitId}/logs`);
      return { habitId, logs: data.logs };
    } catch (e) { return rejectWithValue(e.response?.data?.message); }
  }
);

export const markComplete = createAsyncThunk(
  'logs/markComplete',
  async (habitId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/logs/${habitId}/complete`);
      return { habitId, log: data.log };
    } catch (e) { return rejectWithValue(e.response?.data?.message); }
  }
);

export const fetchStreaks = createAsyncThunk(
  'logs/fetchStreaks',
  async (habitId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/logs/${habitId}/streaks`);
      return { habitId, ...data };
    } catch (e) { return rejectWithValue(e.response?.data?.message); }
  }
);

export const fetchWeeklyStats = createAsyncThunk(
  'logs/fetchWeekly',
  async (habitId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/logs/${habitId}/weekly`);
      return { habitId, stats: data.stats };
    } catch (e) { return rejectWithValue(e.response?.data?.message); }
  }
);

const logsSlice = createSlice({
  name: 'logs',
  initialState: {
    // keyed by habitId: { logs[], currentStreak, longestStreak, weeklyStats[] }
    byHabit: {},
    loading: false,
    error: null,
  },
  reducers: {
    clearLogs: (state) => { state.byHabit = {}; },
  },
  extraReducers: (builder) => {
    builder
      // fetchLogs
      .addCase(fetchLogs.pending,   (s) => { s.loading = true; s.error = null; })
      .addCase(fetchLogs.fulfilled, (s, a) => {
        s.loading = false;
        const { habitId, logs } = a.payload;
        s.byHabit[habitId] = { ...s.byHabit[habitId], logs };
      })
      .addCase(fetchLogs.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      // markComplete — optimistically append
      .addCase(markComplete.fulfilled, (s, a) => {
        const { habitId, log } = a.payload;
        if (!log) return;
        if (!s.byHabit[habitId]) s.byHabit[habitId] = { logs: [] };
        const already = s.byHabit[habitId].logs?.some(l => l._id === log._id);
        if (!already) s.byHabit[habitId].logs = [log, ...(s.byHabit[habitId].logs || [])];
      })

      // fetchStreaks
      .addCase(fetchStreaks.fulfilled, (s, a) => {
        const { habitId, currentStreak, longestStreak } = a.payload;
        s.byHabit[habitId] = { ...s.byHabit[habitId], currentStreak, longestStreak };
      })

      // fetchWeeklyStats
      .addCase(fetchWeeklyStats.fulfilled, (s, a) => {
        const { habitId, stats } = a.payload;
        s.byHabit[habitId] = { ...s.byHabit[habitId], weeklyStats: stats };
      })

      .addCase(logout, (s) => {
        s.byHabit = {};
        s.loading = false;
        s.error = null;
      });
  },
});

export const { clearLogs } = logsSlice.actions;
export default logsSlice.reducer;