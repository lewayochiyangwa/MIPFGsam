import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    data: [],
    loading: false,
    error: null
};

const accountdetailsSlice = createSlice({
    name: 'accountdetails',
    initialState,
    reducers: {
        fetchAccountDetails: (state, action) => {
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

export default accountdetailsSlice.reducer;

export const {fetchAccountDetails, setLoading, setError} = accountdetailsSlice.actions;