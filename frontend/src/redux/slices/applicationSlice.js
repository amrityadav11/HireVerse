import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  applications: [], // Seeker applications list
  applicants: [],    // Recruiter applicant tracking list for active job
  loading: false,
  error: null,
};

const applicationSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    setAppLoading: (state) => {
      state.loading = true;
      state.error = null;
    },
    setApplicationsSuccess: (state, action) => {
      state.loading = false;
      state.applications = action.payload;
    },
    setApplicantsSuccess: (state, action) => {
      state.loading = false;
      state.applicants = action.payload;
    },
    updateApplicantStatusSuccess: (state, action) => {
      state.loading = false;
      state.applicants = state.applicants.map(app => 
        app._id === action.payload._id ? { ...app, status: action.payload.status, screeningNotes: action.payload.screeningNotes } : app
      );
    },
    scheduleInterviewSuccess: (state, action) => {
      state.loading = false;
      state.applicants = state.applicants.map(app => 
        app._id === action.payload._id ? action.payload : app
      );
    },
    setAppFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  setAppLoading,
  setApplicationsSuccess,
  setApplicantsSuccess,
  updateApplicantStatusSuccess,
  scheduleInterviewSuccess,
  setAppFailure,
} = applicationSlice.actions;

export default applicationSlice.reducer;
