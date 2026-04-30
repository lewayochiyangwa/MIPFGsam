import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    tabname:"Money Market",
    loading: false,
    error: null
};

const maintabsparamsSlice = createSlice({
    name: 'maintabsparams',
    initialState,
    reducers: {
        fetchMainTabsParams: (state, action) => {
            // Properly extract nested data from the API response
            state.tabname = action.payload;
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

export default maintabsparamsSlice.reducer;

export const {fetchMainTabsParams, setLoading, setError} = maintabsparamsSlice.actions;