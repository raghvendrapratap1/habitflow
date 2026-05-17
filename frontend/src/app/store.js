import { configureStore } from '@reduxjs/toolkit';
import authReducer   from '../features/auth/authSlice';
import habitsReducer from '../features/habits/habitsSlice';
import logsReducer   from '../features/logs/logsSlice';

export const store = configureStore({
  reducer: {
    auth:   authReducer,
    habits: habitsReducer,
    logs:   logsReducer,
  },
});