// "use client";

import React from "react";
// Assuming you still want to import Label from the same path
import { Label } from "@/components/ui/label"; 

// Props:
// name: The label text
// value: The currently selected value
// options: An array of { label: string, value: any } objects
// onSelect: The handler function called on change
// dataKey: Optional key for the field (for form submission/state management)
// disabled: Whether the dropdown is disabled

const InLineOrderDetailsDropdown = ({
  name,
  value,
  options, // 👈 New required prop: Array of options
  onSelect, // 👈 New handler prop for change event
  dataKey,
  disabled = false,
}) => {
  
  // Handle the change event on the select element
  const handleChange = (event) => {
    // Call the provided onSelect handler with the new value
    if (onSelect) {
      onSelect(event.target.value);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {/* Label */}
      <Label
        htmlFor={name}
        className="w-32 text-right text-xs"
      >
        {name}
      </Label>

      {/* Dropdown (Select) */}
      <select
        id={name}
        name={dataKey || name}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        // Tailwind/CSS classes to match the look of the Input component
        className="flex-1  h-10  px-3 py-2 text-sm border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
      >
        {/* Render a default disabled option if no value is set */}
        {(value === "" || value === 0) && (
            <option value="" disabled>Select {name}</option>
        )}
        
        {/* Map over the options array to create <option> tags */}
        {options && options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default InLineOrderDetailsDropdown;