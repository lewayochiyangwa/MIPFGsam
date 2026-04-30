import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./Orders.css";

import IconRow from "../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";

import InLineDatePickerFields from "./InLineDatePickerFields";
import OrderDetailsTexts2 from "./OrderDetailsTexts2";
import CheckBoxFields from "./CheckBoxFields";
import DatePickerFields from "./DatePickerFields";
import OrderListGrid from "./OrderListGrid";
import InLineCheckFieldsFields from "./InLineCheckFieldsFields";

import { useSelector } from "react-redux";

const Orders = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const count = useSelector((state) => state.counter.value);

  const [isFilterChecked, setIsFilterChecked] = useState(false);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isUnsettledChecked, setIsUnsettledChecked] = useState(false);
  const [isSettledChecked, setIsSettledChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  return (
    <div className="orders-container">
      {/*<IconRow/>*/}
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid">
          <OrderListGrid
            onSelectOrder={setSelectedOrder}
            filters={{
              showConfirmed: isConfirmedChecked,
              showRejected: isRejectedChecked,
              showUnsettled: isUnsettledChecked,
              showSettled: isSettledChecked,
              isFilterChecked: isFilterChecked,
              fromDate: fromDate,
              toDate: toDate,
            }}
          />
        </div>
        <div>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Order Details</Tab>
              <Tab>View Options</Tab>
            </TabList>
            <TabPanel>
              <Tabs forceRenderTabPanel>
                <OrderDetailsTexts2
                  name="Order No."
                  value={selectedOrder?.orderNo || "-"}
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
                  value={selectedOrder?.counterpartyName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Nominal"
                  value={selectedOrder?.nominal?.toString() || "233444"}
                  name2="Currency"
                  value2={selectedOrder?.currCode || count.currency}
                />
                <OrderDetailsTexts2
                  name="Value Date"
                  value={selectedOrder?.valueDate || "1 jan 2023"}
                  name2="Cost"
                  value2={selectedOrder?.price?.toString() || "100 000"}
                />
                <OrderDetailsTexts2
                  name="Maturity Date"
                  value={selectedOrder?.maturityDate || "1 jan 2023"}
                  name2="Interest"
                  value2={selectedOrder?.interest?.toString() || "1 000"}
                />
                <OrderDetailsTexts2
                  name="Tenor "
                  value={selectedOrder?.tenor?.toString() || "56"}
                  name2="Discount"
                  value2={selectedOrder?.discount?.toString() || "0"}
                />
                <OrderDetailsTexts2
                  name="Rate Type "
                  value={selectedOrder?.rateTypeName || "Flat"}
                  name2="Tax"
                  value2={selectedOrder?.tax?.toString() || "0"}
                />
                <OrderDetailsTexts2
                  name="Rate "
                  value={selectedOrder?.rate?.toString() || "2.7"}
                  name2="Maturity value"
                  value2={selectedOrder?.maturityValue?.toString() || "200000"}
                />

                <OrderDetailsTexts2
                  name="Discount Type "
                  value={selectedOrder?.discountTypeName || "Outright"}
                  name2="Arr. Free"
                  value2={selectedOrder?.arrangementFee?.toString() || "0"}
                />
                <OrderDetailsTexts2
                  name="Payment Type "
                  value={selectedOrder?.paymentTypeName || "Outright"}
                  name2="Arr. Free Rate"
                  value2={selectedOrder?.arrangementFeeRate?.toString() || "0"}
                />

    <InLineCheckFieldsFields
                  name="Confirmed"
                  checked={selectedOrder?.confirmed || false}
                  name2="Rejected"
                  checked2={selectedOrder?.rejected || false}
                />
                    <InLineCheckFieldsFields
                  name="Prescribed"
                  checked={selectedOrder?.prescribed || false}
                  name2="Security"
                  checked2={selectedOrder?.security || false}
                />


              </Tabs>
            </TabPanel>
            <TabPanel>
              <Tabs forceRenderTabPanel>
                <div>
                  <CheckBoxFields
                    name="Show Confirmed Orders"
                    checked={isConfirmedChecked}
                    onCheckedChange={setIsConfirmedChecked} // Pass the setter
                  />
                </div>
                <div>
                  <CheckBoxFields
                    name="Rejected Orders"
                    checked={isRejectedChecked}
                    onCheckedChange={setIsRejectedChecked} // Pass the setter
                  />
                </div>
                <div>
                  <CheckBoxFields
                    name="Show Unsettled Orders"
                    checked={isUnsettledChecked}
                    onCheckedChange={setIsUnsettledChecked} // Pass the setter
                  />
                </div>
                <div>
                  <CheckBoxFields
                    name="Show Settled Orders"
                    checked={isSettledChecked}
                    onCheckedChange={setIsSettledChecked} // Pass the setter
                  />
                </div>

                <div className="ml-10 w-3xs">
                  <InLineDatePickerFields
                    name="Value Date"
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

                <div>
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

export default Orders;
