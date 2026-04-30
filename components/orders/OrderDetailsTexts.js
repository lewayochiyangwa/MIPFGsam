import React from "react";

const OrderDetailsTexts = (props) => {
    return (
        <div class="cont">
            <div class="left text-xs">
                <label class="orderlabelname">{props.name}</label>
            </div>
            <div class="left text-xs">
                <label>{props.value}</label>
            </div>
            <div class="clear"></div>
        </div>
    )
}

export default OrderDetailsTexts