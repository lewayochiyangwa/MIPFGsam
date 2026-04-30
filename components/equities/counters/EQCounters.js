import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./EQCounters.css";

import IconRow from "../../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../../orders/ProgressBarItem";
import ProgressBarItem1 from "../../orders/ProgressBarItem1";

import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import CheckBoxFields from "../../orders/CheckBoxFields";
import EQPriceHistoryItemListGrid from "./EQPriceHistoryItemListGrid";
import InLineCheckFieldsFields from "../../orders/InLineCheckFieldsFields";
import EQCountersListGrid from "./EQCountersListGrid";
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

const EQCounters = () => {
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

          
                  <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList >
              <Tab className="w-1/4 h-10">Counters</Tab>
              <Tab className="w-1/4 h-10">Performance</Tab>
              <Tab className="w-1/4 h-10">Price Input</Tab>
              <Tab className="w-1/4 h-10">Indexes / Indicators</Tab>
              <Tab className="w-1/4 h-10">View Options</Tab>
            </TabList>

            <TabPanel>
              <Tabs forceRenderTabPanel>
                      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid">
          <EQCountersListGrid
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
        <div>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Order Details</Tab>
              <Tab>Analysis</Tab>
              <Tab>View Options</Tab>
            </TabList>

            <TabPanel>
              <Tabs forceRenderTabPanel>

                <div className="">
                <div className="">
                  <div className="ml-10 mb-10">
    <OrderDetailsTexts2
                  name="Custodial group."
                  value={selectedOrder?.name
                        || "-"}
     
                />
                <OrderDetailsTexts2
                  name="Order type"
                  value={selectedOrder?.orderTypeName?.toString() || "-"}
                />


                <OrderDetailsTexts2
                  name="Counter"
                  value={selectedOrder?.counterName?.toString() || "-"}
                  name2="Expiry Date"
                  value2={selectedOrder?.expiryDate?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Required shares"
                  value={selectedOrder?.requiredQuantity?.toString() || ""}
                  name2="Allocated"
                  value2={selectedOrder?.orderAllocatedValue || count.currency}
                />
                <OrderDetailsTexts2
                  name="Required Value"
                  value={selectedOrder?.requiredValue || "0"}
                  name2="Allocated"
                  value2={selectedOrder?.orderAllocatedValue?.toString() || "0"}
                />
                <OrderDetailsTexts2
                  name="UnAllocated Value"
                  value={selectedOrder?.orderUnAllocatedValue || ""}
              
                />

                     <OrderDetailsTexts2
                  name="Fulfilled Quantity"
                  value={selectedOrder?.fulFilledQuantity || "0"}
                  name2="Fulfilled Value"
                  value2={selectedOrder?.fulfilledValue?.toString() || "0"}
                />
             
                <OrderDetailsTexts2
                              name="Broker"
                              value={selectedOrder?.stockBrokerName || ""}
                          
                            />
                  </div>
                  </div>
                      <div className="w-210 ">
                  {/*<EQPriceHistoryItemListGrid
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
                    style={{ width: "100%", height: "100%" }}
                  /> */}
                </div>
                  </div>
            
              

            

              </Tabs>
            </TabPanel>   

            <TabPanel>
              <ProgressBarItem
                name="Deal No"
                value={selectedOrder?.dealNo || "-"}
                name2="% Traded"
                completed={selectedOrder?.instrumentTradedVolumePercentage || 0}
                name3="% Area Traded"
                completed2={selectedOrder?.instrumentTradedAreaPercentage || 0}
              />

              <ProgressBarItem1
                name="Limit"
                value={selectedOrder?.instrumentLimit || "-"}
                name2="Actual Limit"
                value2={selectedOrder?.instrumentActualLimit || "0.00"}
                name3="% Volume Traded"
                completed={selectedOrder?.instrumentTradedAreaPercentage || 0}
              />
            </TabPanel>
            
            <TabPanel>
              <Tabs forceRenderTabPanel>
                <div>
                  <InLineCheckFieldsFields
                    name="Show placed orders"
                    checked={isConfirmedChecked}
                    onCheckedChange={setIsConfirmedChecked}
                    name2="Show purchased orders"
                    checked2={isConfirmedAllocationChecked}
                    onCheckedChange2={setIsConfirmedAllocationChecked} 
                  />
                </div>

                   <div>
                  <InLineCheckFieldsFields
                    name="Show sell orders"
                    checked={isRejectedChecked}
                    onCheckedChange={setIsRejectedChecked} 
                    name2="Show expired orders"
                    checked2={isRejectedAllocationChecked}
                    onCheckedChange2={setIsRejectedAllocationChecked} 
                  />
                </div>

                <div className="ml-40">
                  <CheckBoxFields
                    name="Show only broker's notes for this custodial"
                    checked={isFilterChecked}
                    onCheckedChange={setIsFilterChecked} // Pass the setter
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
        </div>
      </SplitPane>
              </Tabs>
            </TabPanel>

            <TabPanel>
   
              <div className="mt-3">
                        ggggg
                 </div>
            </TabPanel>



          </Tabs>
             
       
    </div>


  
  );
};

export default EQCounters;
