"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";


const CheckBoxFields = (props) => {
    return (
        <div className="flex items-center gap-5 mb-5 ml-10 mt-2">
            <Checkbox
         
                id={props.name}
                checked={props.checked || false}
                onCheckedChange={props.onCheckedChange} // Correct event
            />
            <Label 
                htmlFor={props.name} 
                className="text-xs cursor-pointer select-none"
            >
                {props.name}
            </Label>
        </div>
    );
};

export default CheckBoxFields;