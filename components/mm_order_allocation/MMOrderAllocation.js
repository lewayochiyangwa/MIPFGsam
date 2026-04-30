import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";

import IconRow from "../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../orders/ProgressBarItem";
import ProgressBarItem1 from "../orders/ProgressBarItem1";
import "./MMOrderAllocation.css";
import OrderDetailsTexts from "../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import CheckBoxFields from "../orders/CheckBoxFields";
import OrderDetailsTexts3InRow from "../orders/OrderDetailsTexts3InRow";
import InLineCheckFieldsFields from "../orders/InLineCheckFieldsFields";
import MMPlacementListGrid from "./MMOrderAllocationListGrid";
import MMOrderAllocationItemListGrid from "./MMOrderAllocationItemListGrid";
import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";
import MMOrderAllocationListGrid from "./MMOrderAllocationListGrid";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MMOrderAllocation = () => {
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
          <MMOrderAllocationListGrid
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
              <Tab>Allocation Order Details</Tab>

              <Tab>View Options</Tab>
            </TabList>
            <TabPanel>
              <div className="">
                <div className="">
                  <div className="ml-10 mb-10">
                    <OrderDetailsTexts2
                      name="Order No."
                      value={selectedOrder?.orderNo?.toString() || "-"}
                    />
                    <OrderDetailsTexts2
                      name="Counterparty"
                      value={selectedOrder?.counterpartyName?.toString() || "-"}
                    />

                    <OrderDetailsTexts2
                      name="Value Date"
                      value={selectedOrder?.valueDate?.toString() || "-"}
                      name2="Confirmed Amt"
                      value2={selectedOrder?.confirmedRequiredAmount?.toString() || "-"}
                    />
                    <OrderDetailsTexts2
                      name="Maturity Date"
                      value={selectedOrder?.maturityDate?.toString() || "-"}
                      name2="Total Amount"
                      value2={selectedOrder?.totalAmount?.toString() || "-"}
                    />

                    <OrderDetailsTexts2
                      name="Tenor"
                      value={selectedOrder?.tenor?.toString() || "-"}
                      name2="Currency"
                      value2={selectedOrder?.currCode?.toString() || "-"}
                    />

                    <InLineCheckFieldsFields
                      name="Confirmed"
                      checked={selectedOrder?.confirmed || false}
                      name2="Rejected"
                      checked2={selectedOrder?.rejected || false}
                    />
                    <InLineCheckFieldsFields
                      name="Placed"
                      checked={selectedOrder?.settled || false}
                    />
                  </div>
                </div>

                <div className="w-210 ">
                  <MMOrderAllocationItemListGrid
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
                  />
                </div>
              </div>
            </TabPanel>

            <TabPanel>
              <Tabs forceRenderTabPanel>
                <div className="ml-36">
                  <div>
                    <CheckBoxFields
                      name="Show Confirmed Deals"
                      checked={isConfirmedChecked}
                      onCheckedChange={setIsConfirmedChecked}
                    />
                  </div>

                  <div>
                    <CheckBoxFields
                      name="Show Rejected Deals"
                      checked={isRejectedChecked}
                      onCheckedChange={setIsRejectedChecked}
                    />
                  </div>

                  <div>
                    <CheckBoxFields
                      name="Show Matured Deals"
                      checked={isMaturedChecked}
                      onCheckedChange={setIsMaturedChecked}
                    />
                  </div>

                  <div>
                    <CheckBoxFields
                      name="Show My Deals Only"
                      checked={isMaturedAllocationChecked}
                      onCheckedChange={setIsMaturedAllocationChecked}
                    />
                  </div>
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

export default MMOrderAllocation;
