import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  selectedItem: "Analytics", // default navigation item
      loading: false,
    error: null
};



const navigationSlice = createSlice({
    name: 'navigation',
    initialState,
    reducers: {
        fetchSelectedNavItem: (state, action) => {
            state.selectedItem = action.payload;
            state.loading = false;
            state.error = null;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
            state.loading = false;
        }
    }
});

export default navigationSlice.reducer;

export const {fetchSelectedNavItem, setLoading, setError} = navigationSlice.actions;