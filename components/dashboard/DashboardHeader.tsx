"use client"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import InLineDatePickerFields from "@/components/orders/InLineDatePickerFields";
import { useState } from "react";

interface DashboardHeaderProps {
  onDateChange?: (date: any) => void;
}

export function DashboardHeader({ onDateChange }: DashboardHeaderProps) {

    const [fromDate, setFromDate] = useState(new Date());
    const [toDate, setToDate] = useState(new Date());

    const handleDateChange = (date: any) => {
      setFromDate(date);
      if (onDateChange) {
        onDateChange(date);
      }
    };

  return (
    <header className="mb-2 flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) relative z-20 bg-white">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">Filters</h1>
      
                     <div className="ml-30 mt-3 w-3xs">
                        <InLineDatePickerFields
                          name="Value Date"
                          value={fromDate}
                          onDateChange={handleDateChange}
                        />
                      </div>
                         
     
      </div>
    </header>
  )
}
