import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    data:false,
    loading: false,
    error: null
};

const EQReportsSlice = createSlice({
    name: 'eqreportsparams',
    initialState,
    reducers: {
        fetchEQReportsShowParams: (state, action) => {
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

export default EQReportsSlice.reducer;

export const {fetchEQReportsShowParams, setLoading, setError} = EQReportsSlice.actions;