import React, { useState, useEffect,useMemo  } from "react";
import SplitPane from "react-split-pane";
import "./ClientList.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts from "../orders/OrderDetailsTexts";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import CheckBoxFields from "../orders/CheckBoxFields";
import DatePickerFields from "../orders/DatePickerFields";
import ClientListGrid from "./ClientListGrid";
import { useSelector } from "react-redux";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FaLaptopHouse } from "react-icons/fa";

const ClientList = (props) => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const [showViewOptions, setShowViewOptions] = useState(false);
   const [showFilteredClientNum, setShowFilteredClientNum] = useState(0);
   const [isApplyFiltersChecked,setIsApplyFiltersChecked]=useState(true);
  const count = useSelector((state) => state.counter.value);


  const [isActiveChecked, setIsActiveChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);

  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

    const filters = useMemo(
    () => ({
      showActive: isActiveChecked,
      showRejected: isRejectedChecked,
      fromDate: fromDate,
      toDate: toDate,
    }),
    [isActiveChecked, isRejectedChecked, fromDate, toDate]
  );

  return (
    <div className="transactions-container">
      {showViewOptions ? (
        <div className="row-container">
          <div className="left-pane-grid-card">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>CLIENT LIST <span className="text-sm italic text-emerald-500">({showFilteredClientNum})</span></CardTitle>
               
               
              </CardHeader>

              <CardContent className="space-y-4">
                <ClientListGrid
                  onSelectOrder={setSelectedOrder}
                  selectedOrder={selectedOrder}
                  setShowFilteredClientNum={setShowFilteredClientNum}
                  onViewOptionsClick={() =>
                    setShowViewOptions(!showViewOptions)
                  }
                  setShowClientEdit={props.setShowClientEdit}
                  setShowClientsMain={props.setShowClientsMain}
                  setEditingClient={props.setEditingClient}
                  isApplyFiltersChecked={isApplyFiltersChecked}
                  filters={{
                    showConfirmed: isActiveChecked,
                    showRejected: isRejectedChecked,
                    fromDate: fromDate,
                    toDate: toDate,
                  }}
                />
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
          </div>
          {/*  filters={{
                    showActive: isActiveChecked,
                    showRejected: isRejectedChecked,
                    
                    fromDate: fromDate,
                    toDate: toDate,
                  }} */}
          <div className="right-pane-section-card">
            <div >
               <Card className="shadow-lg">
              <CardHeader>
                <CardTitle onClick={() => setShowViewOptions(!showViewOptions)}>VIEW OPTIONS</CardTitle>
               
              </CardHeader>

              <CardContent>
                        <div>
                <CheckBoxFields
                  name="Show Inactive Clients"
                  checked={isActiveChecked}
                  onCheckedChange={setIsActiveChecked}
                />
              </div>
              <div>
                <CheckBoxFields
                  name="Show Clients I Created"
                  checked={isRejectedChecked}
                  onCheckedChange={setIsRejectedChecked}
                />
              </div>



              <div>
                <DatePickerFields
                  name="Client Details From"
                  value={fromDate}
                  onDateChange={setFromDate}
                />
              </div>

              <div>
                <DatePickerFields
                  name="Client Details To"
                  value={toDate}
                  onDateChange={setToDate}
                />
              </div>  
                   <div>
                <CheckBoxFields
                  name="Apply Filters"
                  checked={isApplyFiltersChecked}
                  onCheckedChange={setIsApplyFiltersChecked}
                />
              </div>
                     
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
      
            </div>
          </div>
        </div>
      ) : (
        <div className="left-pane-grid" style={{ width: "100%" }}>
         <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>CLIENT LIST {showFilteredClientNum}</CardTitle>
               
              </CardHeader>

              <CardContent className="space-y-4">
                <ClientListGrid
                  onSelectOrder={setSelectedOrder}
                  selectedOrder={selectedOrder}
                  setShowFilteredClientNum={setShowFilteredClientNum}
                  onViewOptionsClick={() =>
                    setShowViewOptions(!showViewOptions)
                  }
                  setShowClientEdit={props.setShowClientEdit}
                  setShowClientsMain={props.setShowClientsMain}
                  setEditingClient={props.setEditingClient}
                  isApplyFiltersChecked={isApplyFiltersChecked}
                  filters={{
                    showConfirmed: isActiveChecked,
                    showRejected: isRejectedChecked,
                    fromDate: fromDate,
                    toDate: toDate,
                  }}
                />
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
        </div>
      )}
    </div>
  );
};

export default ClientList;
