import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    value:[]
};

const counterSlice = createSlice({
    name: 'counter',
    initialState,
    reducers: {
        incrementByAmount: (state, action) => {
                state.value = action.payload;
        },
              /*  eqAllocateCounterTracker: (state, action) => {
                state.value = action.payload;
        },*/
        increment: (state) => {
            state.value += 1
        }
    }
});

export default counterSlice.reducer;

export const {incrementByAmount,increment} = counterSlice.actions;