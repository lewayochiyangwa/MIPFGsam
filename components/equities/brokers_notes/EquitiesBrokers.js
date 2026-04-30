import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./EquitiesBrokers.css";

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
import EquitiesBrokersListGrid from "./EquitiesBrokersListGrid";
import { useSelector } from "react-redux";
import EquitiesBrokersAllocationsListGrid from "./EquitiesBrokersAllocationsListGrid";
import EquitiesBrokersTransactionsListGrid from "./EquitiesBrokersTransactionsListGrid";
import { is } from "zod/v4/locales";

const EquitiesBrokers = () => {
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
      {/*<IconRow/>*/}
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid">
          <EquitiesBrokersListGrid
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
              <Tab>Details</Tab>
              <Tab>Allocations</Tab>
              <Tab>Scrip</Tab>
              <Tab>Transanctions</Tab>
               <Tab>View Options</Tab>
            </TabList>
            <TabPanel>
              <Tabs forceRenderTabPanel>
                <OrderDetailsTexts2
                  name="Counter."
                  value={selectedOrder?.counter || "-"}
                  name2="Category."
                  value2={selectedOrder?.scripCategoryName?.toString() || "-"}
                />
                <OrderDetailsTexts2
                  name="Broker"
                  value={selectedOrder?.brokerName?.toString() || "-"}
                />

<OrderDetailsTexts2
                  name="Type."
                  value={selectedOrder?.orderTypeName || "-"}
                  name2="Note No."
                  value2={selectedOrder?.batchNo?.toString() || "-"}
                />
                
                

                <OrderDetailsTexts2
                  name="Value Date"
                  value={selectedOrder?.valueDate?.toString() || "-"}
                  name2="Tax"
                  value2={selectedOrder?.tax?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Quantity"
                  value={selectedOrder?.purchaseQuantity?.toString() || "233444"}
                  name2="Brokers Fee"
                  value2={selectedOrder?.amount || count.currency}
                />
                <OrderDetailsTexts2
                  name="Price"
                  value={selectedOrder?.price?.toString() || "1 jan 2023"}
                  name2="VAT"
                  value2={selectedOrder?.interest?.toString() || "100 000"}
                />
                <OrderDetailsTexts2
                  name="Cost"
                  value={selectedOrder?.batchTotal || "1 jan 2023"}
                  name2="Charge"
                  value2={
                    selectedOrder?.differentialInterest?.toString() || "1 000"
                  }
                />
               

                <OrderDetailsTexts2
                  name="Stamp Duty "
                  value={selectedOrder?.stampDuty || "Flat"}
                  name2="Total Amount"
                  value2={
                    selectedOrder?.totalCost?.toString() || "0"
                  }
                />

                   <OrderDetailsTexts2
                  name="Allocated "
                  value={selectedOrder?.allocatedShares?.toString() || "0"}
                  name2="UnAllocated"
                  value2={
                    selectedOrder?.unallocatedShares?.toString() || "0"
                  }
                />

                    <OrderDetailsTexts2
                  name="Reference No."
                  value={selectedOrder?.rateTypeName || "Flat"}
                  name2="NMI"
                  value2={
                    selectedOrder?.nmi?.toString() || "0"
                  }
                />

  <OrderDetailsTexts2
                  name="Settlement Date "
                  value={selectedOrder?.settlementdate || "Flat"}
                  name2="Date Settled"
                  value2={
                    selectedOrder?.valueDate?.toString() || "0"
                  }
                />
               

                 <OrderDetailsTexts2
                  name="Payment Type"
                  value={selectedOrder?.settlementPaymentTypeName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Balancing Account"
                  value={selectedOrder?.balLongAccountNo?.toString() || "-"}
                />

                <InLineCheckFieldsFields
                  name="Confirmed"
                  checked={selectedOrder?.confirmed || false}
                  name2="Settled"
                  checked2={selectedOrder?.settled || false}
                />

                <InLineCheckFieldsFields
                  name="Rejected"
                  checked={selectedOrder?.rejected || false}
                  name2="Settlement Confirmed Settled"
                  checked2={selectedOrder?.settlementConfirmed || false}
                />
                <InLineCheckFieldsFields
                  name="Requires Scrip"
                  checked={selectedOrder?.settled || false}
                  name2="Rejection Reason"
                  checked2={selectedOrder?.maturitySettlementConfirmed || false}
                />

              
              </Tabs>
            </TabPanel>
            
            <TabPanel>
              <div className="w-210 ">
                   <EquitiesBrokersAllocationsListGrid  onSelectOrder={setSelectedOrder} batchID={selectedOrder?.batchID}/>
              </div>
          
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
                <EquitiesBrokersTransactionsListGrid batchID={selectedOrder?.batchID} />
              </Tabs>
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
        </div>
      </SplitPane>
    </div>
  );
};

export default EquitiesBrokers;
