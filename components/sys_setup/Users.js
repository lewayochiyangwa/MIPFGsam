import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./UsersListgrid.css";
import UserPermissionsListgrid from "./UserPermissionsListgrid";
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
import UsersListgrid from "./UsersListgrid";
import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";

const Users = () => {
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
          <UsersListgrid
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
              <Tab>User Details</Tab>
              <Tab>Permissions</Tab>

            </TabList>
            <TabPanel>
              <Tabs forceRenderTabPanel>
                <OrderDetailsTexts2
                  name="Login Name."
                  value={selectedOrder?.loginName || "-"}
               
                />
                <OrderDetailsTexts2
                  name="Fullname"
                  value={selectedOrder?.fullName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="User group"
                  value={selectedOrder?.userGroupName?.toString() || "-"}
                />
                <OrderDetailsTexts2
                  name="E-mail Address"
                  value={selectedOrder?.emailAddress?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Branch"
                  value={selectedOrder?.branchName?.toString() || "-"}
     
                />

                <OrderDetailsTexts2
                  name="default Module"
                  value={selectedOrder?.defaultModule?.toString() || "-"}

                />
                <OrderDetailsTexts2
                  name="Limit"
                  value={selectedOrder?.limit || "-"}

                />
                <OrderDetailsTexts2
                  name="Max Placements"
                  value={selectedOrder?.maximumTotalPlacements || "-"}
           
                />
                  <OrderDetailsTexts2
                  name="Expiry Date"
                  value={selectedOrder?.passwordExpiryDate || "-"}
           
                />
                  <OrderDetailsTexts2
                  name="Creation  Date"
                  value={selectedOrder?.creationDate || "-"}
           
                />
        

                <InLineCheckFieldsFields
                  name="Equities"
                  checked={selectedOrder?.equities || false}
                  name2="Money Market"
                  checked2={selectedOrder?.moneyMarket || false}
                />

                <InLineCheckFieldsFields
                  name="Unit Trusts"
                  checked={selectedOrder?.uniTrusts || false}
                  name2="Property"
                  checked2={selectedOrder?.property || false}
                />
                <InLineCheckFieldsFields
                  name="Security Administrator"
                  checked={selectedOrder?.securityAdministrator || false}
                  name2="Administrator"
                  checked2={selectedOrder?.admin || false}
                />

                <InLineCheckFieldsFields
                  name="Orphan Acccount"
                  checked={selectedOrder?.orphan || false}
                  name2="Active"
                  checked2={selectedOrder?.active || false}
                />

                <InLineCheckFieldsFields
                  name="Super User"
                  checked={selectedOrder?.superUser || false}
                  name2="Show Signature"
                  checked2={selectedOrder?.showSignature || false}
                />

                <InLineCheckFieldsFields
                  name="Deleted"
                  checked={selectedOrder?.deleted || false}
           
                />
              </Tabs>
              
            </TabPanel>



            <TabPanel>
              <Tabs forceRenderTabPanel>

                <div className="w-210 mt-3 ml-3">
   <UserPermissionsListgrid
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
              
              </Tabs>
            </TabPanel>
          </Tabs>
        </div>
      </SplitPane>
    </div>
  );
};

export default Users;
