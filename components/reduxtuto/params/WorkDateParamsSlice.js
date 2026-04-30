import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    workdate:"",
    loading: false,
    error: null
};

const workdateparamsSlice = createSlice({
    name: 'workdateparams',
    initialState,
    reducers: {
        fetchWorkDateParams: (state, action) => {
            // Properly extract nested data from the API response
            state.workdate = action.payload;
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

export default workdateparamsSlice.reducer;

export const {fetchWorkDateParams, setLoading, setError} = workdateparamsSlice.actions;