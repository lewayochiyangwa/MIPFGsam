"use client"

import React from "react"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const OrderDetailsFieldsDropDown = (props) => {
    const [selectedValue, setSelectedValue] = React.useState("")

    // Ensure options is an array
    const optionsArray = Array.isArray(props.options) ? props.options : []

    const handleValueChange = (value) => {
        setSelectedValue(value)
        if (props.onChange) {
            props.onChange(value)
        }
    }

    return (
        <div className="space-y-2">
            <Label htmlFor="dropdown">{props.name}</Label>
            <Select value={selectedValue} onValueChange={handleValueChange}>
                <SelectTrigger id="dropdown" style={{ width: props.width }}>
                    <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                    {optionsArray.length > 0 ? (
                        optionsArray.map((option, index) => (
                            <SelectItem key={index} value={String(option)}>
                                {String(option)}
                            </SelectItem>
                        ))
                    ) : (
                        <div className="p-2 text-sm text-gray-500">No options available</div>
                    )}
                </SelectContent>
            </Select>
        </div>
    )
}

export default OrderDetailsFieldsDropDown