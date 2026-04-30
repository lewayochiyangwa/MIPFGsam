import React, { useState } from "react";

// Mock shadcn/ui components for demo
const Checkbox = ({ id, checked, onCheckedChange }) => (
  <input
    type="checkbox"
    id={id}
    checked={checked}
    onChange={(e) => onCheckedChange?.(e.target.checked)}
    className="w-4 h-4 cursor-pointer"
  />
);

const Label = ({ htmlFor, className, children }) => (
  <label htmlFor={htmlFor} className={className}>
    {children}
  </label>
);

const InLineCheckFieldsFields3 = (props) => {
  return (
    <div className="flex items-center gap-10 ml-48 mt-3">
      {/* First checkbox group */}
      <div className="flex items-center gap-10">
        <Checkbox
          id={props.name}
          checked={props.checked || false}
          onCheckedChange={props.onCheckedChange}
        />
        <Label 
          htmlFor={props.name} 
          className="text-xs cursor-pointer select-none"
        >
          {props.name}
        </Label>
      </div>

      {/* Second checkbox group */}
      <div className="flex items-end gap-10">
        <Checkbox
          id={props.name2}
          checked={props.checked2 || false}
          onCheckedChange={props.onCheckedChange2}
        />
        <Label 
          htmlFor={props.name2} 
          className="text-xs cursor-pointer select-none"
        >
          {props.name2}
        </Label>
      </div>

 <div className="flex items-end gap-10">
        <Checkbox
          id={props.name3}
          checked={props.checked3 || false}
          onCheckedChange={props.onCheckedChange3}
        />
        <Label 
          htmlFor={props.name3} 
          className="text-xs cursor-pointer select-none"
        >
          {props.name3}
        </Label>
      </div>



    </div>

    
  );
};
export default InLineCheckFieldsFields3;