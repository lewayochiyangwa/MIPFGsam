import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./MMSecurities.css";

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
import MMSecuritiesListGrid from "./MMSecuritiesListGrid";

import MMSecuredDealsListGrid from "./MMSecuredDealsListGrid";
import MMUnSecuredDealsListGrid from "./MMUnSecuredDealsListGrid";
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

const MMSecurities = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const count = useSelector((state) => state.counter.value);

  const [isFilterChecked, setIsFilterChecked] = useState(true);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
  const [isConfirmedAllocationChecked, setIsConfirmedAllocationChecked] =
    useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isRejectedAllocationChecked, setIsRejectedAllocationChecked] =
    useState(false);
  const [isMaturedChecked, setIsMaturedChecked] = useState(false);
  const [isMaturedAllocationChecked, setIsMaturedAllocationChecked] =
    useState(false);
  const [isTerminatedChecked, setIsTerminatedChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

   const [selectedTab, setSelectedTab] = React.useState("Securities");

    const handleTabSelect = (index) => {
    const tabNames = [
      "Securities",
      "Secured Deals", 
      "Unsecured Deals",
      "Discharged Securities",
      "Matured Securities",
      "Transfered Securities",
      "View Options"
    ];
    setSelectedTab(tabNames[index]);
  };


  // Refetch grid whenever filter checkbox changes
  useEffect(() => {
    // This will trigger MMPlacementListGrid to refetch with updated filters
    console.log("Filter checkbox changed:", isFilterChecked);
  }, [isFilterChecked]);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>
          {selectedTab} <span className="text-sm italic text-emerald-500"></span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <Tabs forceRenderTabPanel defaultIndex={0} onSelect={handleTabSelect}>
          <TabList>
            <Tab>Securities</Tab>
            <Tab>Secured Deals</Tab>
            <Tab>Unsecured Deals</Tab>

            <Tab>Discharged Securities</Tab>
            <Tab>Matured Securities</Tab>

            <Tab>Transfered Securities</Tab>

            <Tab>View Options</Tab>
          </TabList>
          <TabPanel>
            <Tabs forceRenderTabPanel>
              <MMSecuritiesListGrid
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
            </Tabs>
          </TabPanel>

          <TabPanel>
            <MMSecuredDealsListGrid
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
          </TabPanel>
          
          <TabPanel>
            <MMUnSecuredDealsListGrid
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
          </TabPanel>
           <TabPanel>
            <MMSecuritiesListGrid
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
          </TabPanel>
           <TabPanel>
            <MMSecuritiesListGrid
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
          </TabPanel>
           <TabPanel>
            <MMSecuritiesListGrid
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
          </TabPanel>
          <TabPanel>
            <Tabs forceRenderTabPanel>
              <div>
                <InLineCheckFieldsFields
                  name="Show Confirmed Deals"
                  checked={isConfirmedChecked}
                  onCheckedChange={setIsConfirmedChecked}
                  name2="Show Confirmed Allocations"
                  checked2={isConfirmedAllocationChecked}
                  onCheckedChange2={setIsConfirmedAllocationChecked}
                />
              </div>

              <div>
                <InLineCheckFieldsFields
                  name="Show Rejected Deals"
                  checked={isRejectedChecked}
                  onCheckedChange={setIsRejectedChecked}
                  name2="Rejected Allocations"
                  checked2={isRejectedAllocationChecked}
                  onCheckedChange2={setIsRejectedAllocationChecked}
                />
              </div>

              <div>
                <InLineCheckFieldsFields
                  name="Show Matured Deals"
                  checked={isMaturedChecked}
                  onCheckedChange={setIsMaturedChecked}
                  name2="Show Matured Allocations"
                  checked2={isMaturedAllocationChecked}
                  onCheckedChange2={setIsMaturedAllocationChecked}
                />
              </div>

              <div>
                <InLineCheckFieldsFields
                  name="Show My Deals Only"
                  checked={isMaturedAllocationChecked}
                  onCheckedChange={setIsMaturedAllocationChecked}
                  name2="Show Terminated Allocations"
                  checked2={isTerminatedChecked}
                  onCheckedChange2={setIsTerminatedChecked}
                />
              </div>

              <div className="ml-48 mt-3 w-3xs">
                <InLineDatePickerFields
                  name="Value Date"
                  value={fromDate}
                  onDateChange={setFromDate}
                />
              </div>

              <div className="ml-48 mt-2 w-3xs">
                <InLineDatePickerFields
                  name="To Date"
                  value={toDate}
                  onDateChange={setToDate}
                />
              </div>

              <div className="ml-40">
                <CheckBoxFields
                  name="Apply Filters"
                  checked={isFilterChecked}
                  onCheckedChange={setIsFilterChecked} // Pass the setter
                />
              </div>
            </Tabs>
          </TabPanel>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default MMSecurities;
