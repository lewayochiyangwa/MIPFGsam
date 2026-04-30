"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DatePicker from "react-datepicker";
import { Textarea } from "@/components/ui/textarea";
const OrderDate_TxtField = (props) => {
        const [maturityDate, setMaturityDate] = React.useState(props.value || new Date());
    
    const handleDateChange = (date) => {
        setMaturityDate(date);
        console.log(`${props.name} selected:`, date);
        // Call the parent's callback if provided
        if (props.onDateChange) {
            props.onDateChange(date);
        }
    };
    return (
        <div className="cont">
            {/* First Row */}
            <div className="inline-row">
                   <Label className="orderlabelname text-xs">{props.name}</Label>
                      <DatePicker 
                selected={maturityDate} 
                onChange={handleDateChange}
                shouldCloseOnSelect={false}
                className="w-20 h-10   px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
                
                <Label className="orderlabelname text-xs">{props.name2}</Label>
                    <Textarea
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

export default OrderDate_TxtField