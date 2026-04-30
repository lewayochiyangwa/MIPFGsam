import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    data: [],
    loading: false,
    error: null
};

const permissionsparamsSlice = createSlice({
    name: 'permissionsparams',
    initialState,
    reducers: {
        fetchPermissionsParams: (state, action) => {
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

export default permissionsparamsSlice.reducer;

export const {fetchPermissionsParams, setLoading, setError} = permissionsparamsSlice.actions;