"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
const OrderDetailsText_Field = (props) => {
    return (
        <div className="cont">
            {/* First Row */}
            <div className="inline-row">
                   <Label className="orderlabelname text-xs">{props.name}</Label>
                    <Label className="text-xs">{props.value}</Label>
                
                <Label className="orderlabelname text-xs">{props.name2}</Label>
                    <Input
                        id={props.name2}
                        name={props.dataKey || props.name2}
                        type="text"
                        value={props.value2}
                        placeholder={props.placeholder}
                        onChange={props.onInput}
                        disabled={props.disabled}
                    />
            </div>
            
            <div className="clear"></div>
        </div>
    )
}

export default OrderDetailsText_Field