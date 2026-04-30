//import {decrement,increment,incrementByAmount} from "./CounterSlice";
import {incrementByAmount} from "./CounterSlice";
import {useDispatch, useSelector} from "react-redux";
const Counter =()=> {
    const count = useSelector(state => state.counter.value);
    const dispatch = useDispatch();
    let amount = 0;
    const handleInput = (e) => {
       amount = e.target.value
    }
    return (
        <div>
            <h1>{count}</h1>
            <input onInput={handleInput} type="text"/>
            {/* <button onClick={()=>dispatch(increment())}>+</button>
            <button onClick={()=>dispatch(decrement())}>-</button>*/}

            <button onClick={()=>dispatch(incrementByAmount(Number(amount) || 0))}>Amount</button>
        </div>
    )
}

export  default Counter;