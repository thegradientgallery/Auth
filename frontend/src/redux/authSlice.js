
import { createSlice } from "@reduxjs/toolkit";
import api from "../apiInterceptor";

export const verifyUser = async () => {
  try {
    const response = await api.get("/api/auth/me");
    return response.data.data;
  } catch (error) {
    return null;
  }
};

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: null,
    isAuthenticated: false,
    loading: true
  },

  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.loading = false;
    },

    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
    }
  }
});

export const { setUser, logoutUser } = authSlice.actions;

export default authSlice.reducer;