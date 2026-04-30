import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    loading: false,
    error: null
};

const ClientEditSlice = createSlice({
    name: 'clientedit',
    initialState,
    reducers: {
        fetchClientEdit: (state, action) => {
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

export default ClientEditSlice.reducer;

export const {fetchClientEdit, setLoading, setError} = ClientEditSlice.actions;