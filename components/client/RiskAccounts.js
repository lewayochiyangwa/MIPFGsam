import React, { useState, useEffect } from "react";
import SplitPane from "react-split-pane";
import "./RiskAccounts.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts from "../orders/OrderDetailsTexts";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import CheckBoxFields from "../orders/CheckBoxFields";
import DatePickerFields from "../orders/DatePickerFields";
import RiskAccountsGrid from "./RiskAccountsGrid";
import { useSelector } from "react-redux";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const RiskAccounts = (props) => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const [showViewOptions, setShowViewOptions] = useState(false);
  const count = useSelector((state) => state.counter.value);


  const [isActiveChecked, setIsActiveChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);

  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  return (
    <div className="transactions-container">

        <div className="left-pane-grid" style={{ width: "100%" }}>
         <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>RISK & ACCOUNTS</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <RiskAccountsGrid
                  onSelectOrder={setSelectedOrder}
                  selectedOrder={selectedOrder}
                  onViewOptionsClick={() =>
                    setShowViewOptions(!showViewOptions)
                  }
                  setShowClientEdit={props.setShowClientEdit}
                  setEditingClient={props.setEditingClient}

                  filters={{
                    showConfirmed: isActiveChecked,
                    showRejected: isRejectedChecked,
                    fromDate: fromDate,
                    toDate: toDate,
                  }}
                  counterpartyId={props.counterpartyId}
                />
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
        </div>
    
    </div>
  );
};

export default RiskAccounts;
