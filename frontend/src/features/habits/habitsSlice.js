import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchHabits  = createAsyncThunk('habits/fetchAll', async () => (await api.get('/habits')).data.habits);
export const createHabit  = createAsyncThunk('habits/create',   async (data)     => (await api.post('/habits', data)).data.habit);
export const updateHabit  = createAsyncThunk('habits/update',   async ({ id, data }) => (await api.put(`/habits/${id}`, data)).data.habit);
export const deleteHabit  = createAsyncThunk('habits/delete',   async (id)        => { await api.delete(`/habits/${id}`); return id; });

const habitsSlice = createSlice({
  name: 'habits',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHabits.pending,  (s) => { s.loading = true; })
      .addCase(fetchHabits.fulfilled,(s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(createHabit.fulfilled,(s, a) => { s.items.unshift(a.payload); })
      .addCase(updateHabit.fulfilled,(s, a) => { s.items = s.items.map(h => h._id === a.payload._id ? a.payload : h); })
      .addCase(deleteHabit.fulfilled,(s, a) => { s.items = s.items.filter(h => h._id !== a.payload); });
  },
});

export default habitsSlice.reducer;