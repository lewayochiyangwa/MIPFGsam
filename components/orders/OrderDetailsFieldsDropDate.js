import React, { useState } from "react";
import DatePicker from "react-datepicker";

import "react-datepicker/dist/react-datepicker.css";



const OrderDetailsFieldsDropDate = (props) => {
    const [startDate, setStartDate] = useState(new Date());


    return (
        <div class="cont">
            <div class="left">
                <label class="orderlabelname">{props.name}</label>
            </div>
            <div class="left">
                <DatePicker
                              onSelect={props.handleDateSelect} //when day is clicked
                              onChange={props.handleDateChange} />
            </div>
            <div class="clear"></div>
        </div>

    );
};

export default OrderDetailsFieldsDropDate;