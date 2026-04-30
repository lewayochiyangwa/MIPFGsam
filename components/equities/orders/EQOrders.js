import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./EQOrders.css";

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
import EQOrdersListGrid from "./EQOrdersListGrid";
import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";

const EQOrders = () => {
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

  // Refetch grid whenever filter checkbox changes
  useEffect(() => {
    // This will trigger MMPlacementListGrid to refetch with updated filters
    console.log("Filter checkbox changed:", isFilterChecked);
  }, [isFilterChecked]);

  return (
    <div className="orders-container">
      {/*<IconRow/>*/}
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid">
          <EQOrdersListGrid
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
              <Tab>Orders</Tab>

              <Tab>View Options</Tab>
              <Tab>Orders Report</Tab>
            </TabList>

            <TabPanel>
              <Tabs forceRenderTabPanel>
                <OrderDetailsTexts2
                  name="Order No."
                  value={selectedOrder?.id || "-"}
                />
                <OrderDetailsTexts2
                  name="Broker"
                  value={selectedOrder?.brokerName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Order type"
                  value={selectedOrder?.counterpartyName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Value Date"
                  value={selectedOrder?.valueDate?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Creation Date"
                  value={selectedOrder?.creationDate?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Custodial Group"
                  value={selectedOrder?.custodialGroupName?.toString() || "-"}
                />

             
              

               
              </Tabs>
            </TabPanel>

            <TabPanel>
              <Tabs forceRenderTabPanel>
               <div className="ml-40 mt-3 w-3xs">
                
                  <CheckBoxFields
                    name="Show Closed  Orders"
                    checked={isConfirmedChecked}
                    onCheckedChange={setIsConfirmedChecked}
              
                  />
                </div>

               <div className="ml-40 mt-3 w-3xs">
                  <CheckBoxFields
                    name="Show Placed Orders"
                    checked={isRejectedChecked}
                    onCheckedChange={setIsRejectedChecked}
          
                  />
                </div>

                <div className="ml-40 mt-3 w-3xs">
                  <CheckBoxFields
                    name="Show Purchase Orders"
                    checked={isMaturedChecked}
                    onCheckedChange={setIsMaturedChecked}
          
                  />
                </div>

                 <div className="ml-40 mt-3 w-3xs">
                  <CheckBoxFields
                    name="Show Sell Orders"
                    checked={isMaturedAllocationChecked}
                    onCheckedChange={setIsMaturedAllocationChecked}
                  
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
          </Tabs>
        </div>
      </SplitPane>
    </div>
  );
};

export default EQOrders;
