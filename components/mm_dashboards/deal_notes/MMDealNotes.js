import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./MMDealNotes.css";

import IconRow from "../../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../../orders/ProgressBarItem";
import ProgressBarItem1 from "../../orders/ProgressBarItem1";

import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import CheckBoxFields from "../../orders/CheckBoxFields";
import OrderDetailsTexts3InRow from "../../orders/OrderDetailsTexts3InRow";
import InLineCheckFieldsFields from "../../orders/InLineCheckFieldsFields";
import MMDealNotesListGrid from "./MMDealNotesListGrid";
import MMDealNotesListGrid2 from "./MMDealNotesListGrid2";
import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MMDealNotes = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const count = useSelector((state) => state.counter.value);

  const [isFilterChecked, setIsFilterChecked] = useState(true);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
   const [isConfirmedAllocationChecked, setIsConfirmedAllocationChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isRejectedAllocationChecked, setIsRejectedAllocationChecked] = useState(false);
  const [isMaturedChecked, setIsMaturedChecked] = useState(false);
  const [isMaturedAllocationChecked, setIsMaturedAllocationChecked] = useState(false);
  const [isTerminatedChecked, setIsTerminatedChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  // Refetch grid whenever filter checkbox changes
  useEffect(() => {
    // This will trigger MMPlacementListGrid to refetch with updated filters
    console.log("Filter checkbox changed:", isFilterChecked);
  }, [isFilterChecked]);

  return (
    <div className="orders-container">

          <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Deal Notes <span className="text-sm italic text-emerald-500"></span></CardTitle>
               
               
              </CardHeader>

              <CardContent className="space-y-4">
                  <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList >
              <Tab className="w-1/4 h-10">Counterparty Deals</Tab>
              <Tab className="w-1/4 h-10">Client Deals</Tab>
            </TabList>

            <TabPanel>
              <Tabs forceRenderTabPanel>
                    
              <div className="mt-3">
                          <MMDealNotesListGrid
            onSelectOrder={setSelectedOrder}
            filters={{
              showFilters: isFilterChecked,
              showConfirmed: isConfirmedChecked,
              showConfirmedAllocation: isConfirmedAllocationChecked,
              showRejected: isRejectedChecked,
              showRejectedAllocation: isRejectedAllocationChecked,
              showMatured: isMaturedChecked,
              showMaturedAllocation: isMaturedAllocationChecked,
              showTerminated: isTerminatedChecked,
              fromDate: fromDate,
              toDate: toDate,
            }}
          />
                 </div>
              </Tabs>
            </TabPanel>

            <TabPanel>
   
              <div className="mt-3">
                          <MMDealNotesListGrid2
            onSelectOrder={setSelectedOrder}
            filters={{
              showFilters: isFilterChecked,
              showConfirmed: isConfirmedChecked,
              showConfirmedAllocation: isConfirmedAllocationChecked,
              showRejected: isRejectedChecked,
              showRejectedAllocation: isRejectedAllocationChecked,
              showMatured: isMaturedChecked,
              showMaturedAllocation: isMaturedAllocationChecked,
              showTerminated: isTerminatedChecked,
              fromDate: fromDate,
              toDate: toDate,
            }}
          />
                 </div>
            </TabPanel>



          </Tabs>
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
       
    </div>
  );
};

export default MMDealNotes;
