import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./MMPlacement.css";

import IconRow from "../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../orders/ProgressBarItem";
import ProgressBarItem1 from "../orders/ProgressBarItem1";

import OrderDetailsTexts from "../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import CheckBoxFields from "../orders/CheckBoxFields";
import OrderDetailsTexts3InRow from "../orders/OrderDetailsTexts3InRow";
import InLineCheckFieldsFields from "../orders/InLineCheckFieldsFields";
import MMPlacementListGrid from "./MMPlacementListGrid";
import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";

const MMPlacement = () => {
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
          <MMPlacementListGrid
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
              <Tab>Placement Details</Tab>
              <Tab>Settlement</Tab>
              <Tab>Allocations</Tab>
              <Tab>View Options</Tab>
            </TabList>
            <TabPanel>
              <Tabs forceRenderTabPanel>
                <OrderDetailsTexts2
                  name="Deal No."
                  value={selectedOrder?.dealNo || "-"}
                  name2="Order No."
                  value2={selectedOrder?.orderNo?.toString() || "-"}
                />
                <OrderDetailsTexts2
                  name="Counterparty"
                  value={selectedOrder?.counterpartyName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Asset"
                  value={selectedOrder?.instrumentTypeName?.toString() || "-"}
                />
                <OrderDetailsTexts2
                  name="Exposure"
                  value={selectedOrder?.exposureName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Counterpart"
                  value={selectedOrder?.tradingCounterpart?.toString() || "-"}
                  name2="Currency"
                  value2={selectedOrder?.currCode?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Nominal"
                  value={selectedOrder?.nominal?.toString() || "233444"}
                  name2="Cost"
                  value2={selectedOrder?.amount || count.currency}
                />
                <OrderDetailsTexts2
                  name="Value Date"
                  value={selectedOrder?.valueDate || "1 jan 2023"}
                  name2="Interest"
                  value2={selectedOrder?.interest?.toString() || "100 000"}
                />
                <OrderDetailsTexts2
                  name="Maturity Date"
                  value={selectedOrder?.maturityDate || "1 jan 2023"}
                  name2="Diff. Interest"
                  value2={
                    selectedOrder?.differentialInterest?.toString() || "1 000"
                  }
                />
                <OrderDetailsTexts3InRow
                  name="Tenor "
                  value={selectedOrder?.tenor?.toString() || "56"}
                  name2="/"
                  value2={selectedOrder?.annum?.toString() || "0"}
                  name3="Discount"
                  value3={selectedOrder?.discount?.toString() || "0"}
                />

                <OrderDetailsTexts2
                  name="Rate Type "
                  value={selectedOrder?.rateTypeName || "Flat"}
                  name2="DTR"
                  value2={
                    selectedOrder?.differentialInterestRate?.toString() || "0"
                  }
                />

                <OrderDetailsTexts3InRow
                  name="Rate "
                  value={selectedOrder?.rate?.toString() || "56"}
                  name2=">"
                  value2={selectedOrder?.annum1?.toString() || "0"}
                  name3="Tax"
                  value3={selectedOrder?.tax?.toString() || "0"}
                />

                <OrderDetailsTexts2
                  name="Maturity Value "
                  value={selectedOrder?.maturityValue || "0"}
                  name2="YTM"
                  value2={selectedOrder?.yieldToMaturity?.toString() || "0"}
                />
                <OrderDetailsTexts2
                  name="Discount Type "
                  value={selectedOrder?.discountTypeName || "Outright"}
                  name2="Arr. Free"
                  value2={selectedOrder?.arrangementFee?.toString() || "0"}
                />
                <OrderDetailsTexts2
                  name="Instrument Limit "
                  value={selectedOrder?.instrumentLimit || "Outright"}
                  name2="Arr. fee Rate"
                  value2={selectedOrder?.arrangementFeeRate?.toString() || "0"}
                />
                <OrderDetailsTexts2
                  name="Actual Limit "
                  value={selectedOrder?.instrumentActualLimit || "0"}
                  name2="Security"
                  value2={selectedOrder?.securityValue?.toString() || "0"}
                />

                <InLineCheckFieldsFields
                  name="Prescribed"
                  checked={selectedOrder?.prescribed || false}
                  name2="Matured"
                  checked2={selectedOrder?.matured || false}
                />

                <InLineCheckFieldsFields
                  name="Rejected"
                  checked={selectedOrder?.rejected || false}
                  name2="Maturity Settled"
                  checked2={selectedOrder?.maturitySettled || false}
                />
                <InLineCheckFieldsFields
                  name="Settled"
                  checked={selectedOrder?.settled || false}
                  name2="Maturity Settlement Confirmed"
                  checked2={selectedOrder?.maturitySettlementConfirmed || false}
                />

                <InLineCheckFieldsFields
                  name="Settled Confirmed"
                  checked={selectedOrder?.settlementConfirmed || false}
                  name2="Rollover"
                  checked2={selectedOrder?.rollover || false}
                />

                <InLineCheckFieldsFields
                  name="Secured"
                  checked={selectedOrder?.secured || false}
                  name2="Terminated"
                  checked2={selectedOrder?.terminated || false}
                />
              </Tabs>
            </TabPanel>
            
            <TabPanel>
              <div className="card-divider">Deal Settlement Details</div>
              <div className="mt-3">
                <OrderDetailsTexts
                  name="Reference No. "
                  value={selectedOrder?.paymentReferenceNo?.toString() || "56"}
                />
              </div>

              <OrderDetailsTexts
                name="Date "
                value={selectedOrder?.settlementDate?.toString()}
              />
              <OrderDetailsTexts
                name="Payment Type "
                value={selectedOrder?.paymentTypeName?.toString()}
              />

              <div className="ml-36">
                <CheckBoxFields
                  name="Settled"
                  checked={selectedOrder?.settled || false}
                />

                <CheckBoxFields
                  name="Settlement Confirmed"
                  checked={selectedOrder?.settlementConfirmed || false}
                />
              </div>
              <div className="card-divider">Maturity Settlement Details</div>
              <div className="mt-3">
                <OrderDetailsTexts
                  name="Reference No. "
                  value={selectedOrder?.paymentReferenceNo?.toString() || "56"}
                />
              </div>

              <OrderDetailsTexts
                name="Date "
                value={selectedOrder?.maturityDate?.toString()}
              />
              <OrderDetailsTexts
                name="Payment Type "
                value={selectedOrder?.paymentTypeName?.toString()}
              />

              <div className="ml-36">
                <CheckBoxFields
                  name="Maturity Settled"
                  checked={selectedOrder?.maturitySettled || false}
                />

                <CheckBoxFields
                  name="Maturity Settlement Confirmed"
                  checked={selectedOrder?.maturitySettlementConfirmed || false}
                />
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

export default MMPlacement;
