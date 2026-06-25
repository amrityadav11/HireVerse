import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  rooms: [],
  activeRoom: null,
  messages: [],
  loading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setChatLoading: (state) => {
      state.loading = true;
      state.error = null;
    },
    setRoomsSuccess: (state, action) => {
      state.loading = false;
      state.rooms = action.payload;
    },
    setActiveRoomSuccess: (state, action) => {
      state.loading = false;
      state.activeRoom = action.payload;
    },
    setMessagesSuccess: (state, action) => {
      state.loading = false;
      state.messages = action.payload;
    },
    addMessageSuccess: (state, action) => {
      state.messages.push(action.payload);
      // Update room last message in the rooms listing
      if (state.activeRoom) {
        state.rooms = state.rooms.map(room => {
          if (room._id === state.activeRoom._id) {
            return {
              ...room,
              messages: [...room.messages, action.payload],
              updatedAt: new Date().toISOString(),
            };
          }
          return room;
        });
      }
    },
    setChatFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  setChatLoading,
  setRoomsSuccess,
  setActiveRoomSuccess,
  setMessagesSuccess,
  addMessageSuccess,
  setChatFailure,
} = chatSlice.actions;

export default chatSlice.reducer;
