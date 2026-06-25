import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  jobs: [],
  currentJob: null,
  loading: false,
  error: null,
};

const jobSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setJobLoading: (state) => {
      state.loading = true;
      state.error = null;
    },
    setJobsSuccess: (state, action) => {
      state.loading = false;
      state.jobs = action.payload;
    },
    setCurrentJobSuccess: (state, action) => {
      state.loading = false;
      state.currentJob = action.payload;
    },
    addJobSuccess: (state, action) => {
      state.loading = false;
      state.jobs.unshift(action.payload);
    },
    updateJobSuccess: (state, action) => {
      state.loading = false;
      state.jobs = state.jobs.map(job => 
        job._id === action.payload._id ? action.payload : job
      );
      if (state.currentJob && state.currentJob._id === action.payload._id) {
        state.currentJob = action.payload;
      }
    },
    closeJobSuccess: (state, action) => {
      state.loading = false;
      state.jobs = state.jobs.filter(job => job._id !== action.payload);
      if (state.currentJob && state.currentJob._id === action.payload) {
        state.currentJob.status = 'closed';
      }
    },
    setJobFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  setJobLoading,
  setJobsSuccess,
  setCurrentJobSuccess,
  addJobSuccess,
  updateJobSuccess,
  closeJobSuccess,
  setJobFailure,
} = jobSlice.actions;

export default jobSlice.reducer;
