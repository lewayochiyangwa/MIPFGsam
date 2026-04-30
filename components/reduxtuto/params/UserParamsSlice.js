import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    data: [],
    loading: false,
    error: null
};

const userparamsSlice = createSlice({
    name: 'userparams',
    initialState,
    reducers: {
        fetchUserParams: (state, action) => {
            // Properly extract nested data from the API response
            state.data = action.payload;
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

export default userparamsSlice.reducer;

export const {fetchUserParams, setLoading, setError} = userparamsSlice.actions;