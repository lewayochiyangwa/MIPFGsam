"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const DatePickerFields = (props) => {
  const [selectedDate, setSelectedDate] = React.useState(props.value || null);

  React.useEffect(() => {
    setSelectedDate(props.value || null);
  }, [props.value]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    if (props.onDateChange) {
      props.onDateChange(date);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {/* Label */}
      {props.name && (
        <Label
          htmlFor={props.name}
          className="w-32 text-xs font-medium  whitespace-nowrap"
        >
          {props.name}
        </Label>
      )}

      {/* Date Picker */}
      <DatePicker
        selected={selectedDate}
        onChange={handleDateChange}
        dateFormat={props.dateFormat || "dd/MM/yyyy"}
        placeholderText={props.placeholder || "Select date"}
        shouldCloseOnSelect={true}
        className="flex-1 min-w-0 px-3 py-2 text-sm border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
        wrapperClassName="w-full"
        popperClassName="z-50"
        id={props.name}
        disabled={props.disabled}
        
      />
    </div>
  );
};

export default DatePickerFields;