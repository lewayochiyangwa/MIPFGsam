"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const InLineOrderDetailsFields = ({
  name,
  value,
  placeholder,
  onInput,
  dataKey,
  disabled = false,
}) => {
  return (
    <div className="flex items-center gap-3">
      <Label
        htmlFor={name}
        className="w-32 text-right text-xs "//font-medium
      >
        {name}
      </Label>

      <Input
        id={name}
        name={dataKey || name}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={onInput}
        disabled={disabled}
     
      
      />
    </div>
  );
};

export default InLineOrderDetailsFields;