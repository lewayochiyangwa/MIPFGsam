import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    data:false,
    loading: false,
    error: null
};

const ClientCreatonTypeSlice = createSlice({
    name: 'clientcreationtypeparams',
    initialState,
    reducers: {
        fetchClientcreationtypeParams: (state, action) => {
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

export default ClientCreatonTypeSlice.reducer;

export const {fetchClientcreationtypeParams, setLoading, setError} = ClientCreatonTypeSlice.actions;