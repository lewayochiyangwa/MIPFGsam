"use client"

import React from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const OrderDetailsFields = (props) => {
    return (
        <div className="space-y-2">
            <Label htmlFor={props.name}>{props.name}</Label>
            <Input
                id={props.name}
                name={props.name}
                type="text"
                placeholder={props.placeholder || ""}
                onInput={props.onInput}
                style={{ width: props.width }}
                disabled={props.disabled || false}
            />
        </div>
    )
}

export default OrderDetailsFields