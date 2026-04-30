import React, { useState, useEffect } from "react";
import SplitPane from "react-split-pane";
import "./Transanctions.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts from "../orders/OrderDetailsTexts";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import CheckBoxFields from "../orders/CheckBoxFields";
import DatePickerFields from "../orders/DatePickerFields";
import EQTransListGrid from "./EQTransListGrid";
import { useSelector } from "react-redux";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Transanctions = () => {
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
    <div className="transactions-container">
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={750}>
        <div className="left-pane-grid">

          
          

          {/*<Card className="shadow-lg">
              <CardHeader>
                <CardTitle>TRANSACTIONS</CardTitle>
               
              </CardHeader>

              <CardContent className="space-y-4">
              
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>*/}
             <EQTransListGrid
            onSelectOrder={setSelectedOrder}
            selectedOrder={selectedOrder}
            filters={{
              showConfirmed: isConfirmedChecked,
              showRejected: isRejectedChecked,
              showUnsettled: isUnsettledChecked,
              showSettled: isSettledChecked,
              fromDate: fromDate,
              toDate: toDate
            }}
          />
          
        </div>
        <div>

            <Tabs  defaultIndex={0}>
                      <TabList>
                        <Tab>Order Details</Tab>
                        <Tab>View Options</Tab>
                      </TabList>
                      <TabPanel>
                        <Tabs forceRenderTabPanel>
                              <div className="right-pane-section">
           
            <div className="transaction-details-scroll">
              <OrderDetailsTexts
                value={selectedOrder?.id || "N/A"}
                name="Transaction ID"
              />
              <OrderDetailsTexts
                value={selectedOrder?.date || "N/A"}
                name="Date"
              />
              <OrderDetailsTexts
                value={selectedOrder?.transactionTypeName || "N/A"}
                name="Transaction Type"
              />
              <OrderDetailsTexts2
                name="Debit Amount"
                value={selectedOrder?.debitAmount?.toString() || "0"}
                name2="Credit Amount"
                value2={selectedOrder?.creditAmount?.toString() || "0"}
              />
              <OrderDetailsTexts
                value={selectedOrder?.currCode || "N/A"}
                name="Currency"
              />
              <OrderDetailsTexts2
                name="Currency Debit Amount"
                value={selectedOrder?.currencyDebitAmount?.toString() || "0"}
                name2="Currency Credit Amount"
                value2={selectedOrder?.currencyCreditAmount?.toString() || "0"}
              />
              <OrderDetailsTexts
                value={selectedOrder?.currencyConversionRate?.toString() || "0"}
                name="Currency Conversion Rate"
              />
              <OrderDetailsTexts
                value={selectedOrder?.amount?.toString() || "0"}
                name="Amount"
              />
              <OrderDetailsTexts
                value={selectedOrder?.longName || "N/A"}
                name="Client Name"
              />
              <OrderDetailsTexts2
                name="Client No."
                value={selectedOrder?.clientNo || "N/A"}
                name2="Search Name"
                value2={selectedOrder?.searchName || "N/A"}
              />
              <OrderDetailsTexts2
                name="Account ID"
                value={selectedOrder?.accountID || "N/A"}
                name2="Account No."
                value2={selectedOrder?.accountNo || "N/A"}
              />
              <OrderDetailsTexts2
                name="Balancing Account ID"
                value={selectedOrder?.balancingAccountID || "N/A"}
                name2="Balancing Account Name"
                value2={selectedOrder?.balancingAccountName || "N/A"}
              />
              <OrderDetailsTexts2
                name="Balancing Account No."
                value={selectedOrder?.balAccountNo || "N/A"}
                name2="Balancing Bank"
                value2={selectedOrder?.balBank || "N/A"}
              />
            </div>
          </div>
                        </Tabs>
                      </TabPanel>
                      <TabPanel>
                        <Tabs forceRenderTabPanel>
                         
          <div className="right-pane-section">
           
            <div className="filter-options-scroll">
             
                <CheckBoxFields
                  name="Show Confirmed Orders"
                  checked={isConfirmedChecked}
                  onCheckedChange={setIsConfirmedChecked}
                />
             
           
                <CheckBoxFields
                  name="Rejected Orders"
                  checked={isRejectedChecked}
                  onCheckedChange={setIsRejectedChecked}
                />
            
             
                <CheckBoxFields
                  name="Show Unsettled Orders"
                  checked={isUnsettledChecked}
                  onCheckedChange={setIsUnsettledChecked}
                />
            
            
                <CheckBoxFields
                  name="Show Settled Orders"
                  checked={isSettledChecked}
                  onCheckedChange={setIsSettledChecked}
                />
           

            
                <DatePickerFields 
                  name="From Date"
                  value={fromDate}
                  onDateChange={setFromDate}
                />
            

             
                <DatePickerFields 
                  name="To Date"
                  value={toDate}
                  onDateChange={setToDate}
                />
            

             
                <CheckBoxFields
                  name="Apply Filters"
                  checked={isFilterChecked}
                  onCheckedChange={setIsFilterChecked}
                />
             
            </div>
          </div>
                        </Tabs>
                      </TabPanel>
                    </Tabs>

     

        </div>
      </SplitPane>
    </div>
  );
};

export default Transanctions;