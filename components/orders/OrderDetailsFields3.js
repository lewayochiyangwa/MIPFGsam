"use client"

import React from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import DropDownComponent from "../utils/DropDownComponent"

const OrderDetailsFields3 = (props) => {

    return (
        <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
                <Label htmlFor={props.name}>{props.name}</Label>
                <Input
                    id={props.name}
                    name={props.name}
                    type="text"
                    placeholder={props.placeholder || ""}
                    style={{ width: props.width }}
                    disabled={props.disabled || false}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor={props.name2}>{props.name2}</Label>
                <Input
                    id={props.name2}
                    name={props.name2}
                    type="text"
                    placeholder={props.placeholder2 || ""}
                    style={{ width: props.width }}
                    disabled={props.disabled || false}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="dropdown">{props.dropdownLabel || "Select"}</Label>
                <DropDownComponent 
                    id="dropdown"
                    style={{ width: props.width2 }} 
                    options={props.options}
                />
            </div>
        </div>
    )
}

export default OrderDetailsFields3