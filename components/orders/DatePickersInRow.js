import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const DatePickersInRow = ({
  label1 = "Start Date",
  label2 = "End Date",
  value1,
  value2,
  onChange1,
  onChange2,
  placeholder1 = "Select start date",
  placeholder2 = "Select end date",
  disabled = false,
  className = "",
  dateFormat = "dd/MM/yyyy",
}) => {
  return (
    <div className={`flex flex-wrap items-center gap-4 ${className}`}>
      {/* First Date Picker */}
      <div className="flex-1 min-w-[180px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label1}
        </label>
        <DatePicker
          selected={value1}
          onChange={onChange1}
          placeholderText={placeholder1}
          dateFormat={dateFormat}
          disabled={disabled}
          shouldCloseOnSelect={true}
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          wrapperClassName="w-full"
        />
      </div>

      {/* Second Date Picker */}
      <div className="flex-1 min-w-[180px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label2}
        </label>
        <DatePicker
          selected={value2}
          onChange={onChange2}
          placeholderText={placeholder2}
          dateFormat={dateFormat}
          disabled={disabled}
          shouldCloseOnSelect={true}
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          wrapperClassName="w-full"
        />
      </div>
    </div>
  );
};

export default DatePickersInRow;