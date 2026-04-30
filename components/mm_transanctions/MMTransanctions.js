import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./MMTransanctions.css";

import IconRow from "../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";

import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import CheckBoxFields from "../orders/CheckBoxFields";
import DatePickerFields from "../orders/DatePickerFields";
import MMTransListGrid from "./MMTransListGrid";
import { useSelector } from "react-redux";

import { CircleX } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FaClosedCaptioning } from "react-icons/fa";

const MMTransanctions = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
    const [showViewOptions, setShowViewOptions] = useState(false);
       const [showFilteredClientNum, setShowFilteredClientNum] = useState(0);
  const count = useSelector((state) => state.counter.value);

  const [isFilterChecked, setIsFilterChecked] = useState(false);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isUnsettledChecked, setIsUnsettledChecked] = useState(false);
  const [isSettledChecked, setIsSettledChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  return (
    <div className="transactions-container">
        {/* Main layout container, perhaps using CSS for sizing/arrangement */}
        <div className={showViewOptions ? "row-container" : "single-column-container"}>
            
            {/* 1. The Grid (Always Rendered) */}
            <div className={showViewOptions ? "left-pane-grid-card" : "left-pane-grid"}>
                <Card className="shadow-lg">
                    <CardTitle>Transactions <span className="text-sm italic text-emerald-500">({showFilteredClientNum})</span></CardTitle>
                    <CardContent className="space-y-4">
                     <div className="grid-scroll-container">
                     <MMTransListGrid
                       setShowFilteredClientNum={setShowFilteredClientNum}
               onViewOptionsClick={() =>
                    setShowViewOptions(!showViewOptions)
                  }
                onSelectOrder={setSelectedOrder}
                filters={{
                  showConfirmed: isConfirmedChecked,
                  showRejected: isRejectedChecked,
                  showUnsettled: isUnsettledChecked,
                  showSettled: isSettledChecked,
                  fromDate: fromDate,
                  toDate: toDate,
                }}
              />
               </div>
                    </CardContent>
                    {/* ... CardFooter ... */}
                </Card>
            </div>

            {/* 2. The View Options Panel (Conditionally Rendered) */}
            {showViewOptions && (
                <div className="right-pane-section-card">
                                   <Card className="shadow-lg">
              <CardHeader>
                <div className="row">   <CardTitle >VIEW OPTIONS</CardTitle><CircleX onClick={() => setShowViewOptions(!showViewOptions)}  className="ml-40" /></div>
               
              
              </CardHeader>

              <CardContent>
                             
                  <CheckBoxFields
                    name="Show Confirmed Orders"
                    checked={isConfirmedChecked}
                    onCheckedChange={setIsConfirmedChecked} // Pass the setter
                  />
              
               
                  <CheckBoxFields
                    name="Rejected Orders"
                    checked={isRejectedChecked}
                    onCheckedChange={setIsRejectedChecked} // Pass the setter
                  />
              
                
                  <CheckBoxFields
                    name="Show Unsettled Orders"
                    checked={isUnsettledChecked}
                    onCheckedChange={setIsUnsettledChecked} // Pass the setter
                  />
               
                  <CheckBoxFields
                    name="Show Settled Orders"
                    checked={isSettledChecked}
                    onCheckedChange={setIsSettledChecked} // Pass the setter
                  />
                
                  

                   <div className="ml-10 mt-2 w-3xs">
                  <InLineDatePickerFields
                    name="From Date"
                   value={fromDate}
                    onDateChange={setFromDate}
                  />
                </div>
              
                 <div className="ml-10 mt-2 w-3xs">
                  <InLineDatePickerFields
                name="To Date"
                    value={toDate}
                    onDateChange={setToDate}
                  />
                </div>
                 
                
                  <CheckBoxFields
                    name="Apply Filters"
                    checked={isFilterChecked}
                    onCheckedChange={setIsFilterChecked} // Pass the setter
                  />
                
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
                </div>
            )}
        </div>
    </div>
  );
};

export default MMTransanctions;
