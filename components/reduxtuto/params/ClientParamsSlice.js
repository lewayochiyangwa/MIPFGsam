import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    Modules:[],
    DiscountType: [],
    CustodialGroup: [],
    ClientGroup: [],
    loading: false,
    error: null
};

const clientparamsSlice = createSlice({
    name: 'clientparams',
    initialState,
    reducers: {
        fetchClientParams: (state, action) => {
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

export default clientparamsSlice.reducer;

export const {fetchClientParams, setLoading, setError} = clientparamsSlice.actions;