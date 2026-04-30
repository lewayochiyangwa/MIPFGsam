import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    value: true,
};

const booleanSlice = createSlice({
    name: 'boolean',
    initialState,
    reducers: {
        toggleValue: (state) => {
            state.value = !state.value;
        },
    },
});

export default booleanSlice.reducer;

export const { toggleValue } = booleanSlice.actions;