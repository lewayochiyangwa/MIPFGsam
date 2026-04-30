"use client"

import React from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const DatePickerFields = (props) => {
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
        <div >
            <Label className="ml-10 text-xs" htmlFor={props.name}>{props.name}</Label>
            <DatePicker 
                selected={maturityDate} 
                onChange={handleDateChange}
                shouldCloseOnSelect={false}
                className="w-20 h-10 mb-5 ml-10 mt-3 px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
        </div>
    )
}

export default DatePickerFields