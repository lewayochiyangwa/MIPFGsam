import React from "react";

const OrderDetailsTexts2 = (props) => {
    return (
        <div class="cont">
            <div class="left">
                <label class="orderlabelname text-xs ">{props.name}</label>
            </div>
            <div class="left">
                <label class=" text-xs">{props.value}</label>
            </div>

            <div class="left">
                <label class="orderlabelname text-xs ">{props.name2}</label>
            </div>
            <div class="left">
                <label class="text-xs">{props.value2}</label>
            </div>
            <div class="clear"></div>
        </div>
    )
}

export default OrderDetailsTexts2