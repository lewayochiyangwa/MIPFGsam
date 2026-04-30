import React, { useState, useEffect } from "react";
import SplitPane from "react-split-pane";

import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import CheckBoxFields from "../../orders/CheckBoxFields";
import DatePickersInRow from "../../orders/DatePickersInRow";
import SearchBoxField from "./SearchBoxField";
import EQPerfomanceListGrid from "./EQPerfomanceListGrid";
import { useSelector } from "react-redux";
import { Card, CardHeader, CardTitle, CardContent } 
from "@/components/ui/card";
import axios from "axios";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const EQPerfomance = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const [apiData, setApiData] = useState([]);
  const [accountDetails, setAccountDetails] = useState(null);
  const [transactionDetails, setTransactionDetails] = useState(null); // New state for transaction details
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const count = useSelector((state) => state.counter.value);
  const [isFilterChecked, setIsFilterChecked] = useState(false);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isUnsettledChecked, setIsUnsettledChecked] = useState(false);
  const [isSettledChecked, setIsSettledChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [searchInput, setSearchInput] = useState("");

  // Fetch account search data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const accountSearchPayload = {
          accountTypeName: "",
          searchString: searchInput,
          valueDate: new Date().toISOString(),
          eqAllowAllocation: false,
          eqAllowTransaction: true,
          eqAllowSettlement: false,
          mmAllowPlacement: false,
          mmAllowAllocation: false,
          mmAllowTransaction: false,
          mmAllowSettlement: false,
          utAllowAllocation: false,
          utAllowTransaction: false,
          positiveBalances: false,
          useCustodialGroup: false,
          custodialGroup: 0,
          currencyID: 0,
          eqAllowStatement: false,
          mmAllowStatement: false,
          utAllowStatement: false,
          prAllowAllocation: false,
          prAllowTransaction: false,
          prAllowSettlement: false,
          prAllowStatement: false,
          usedOnly: false,
        };


        const response = await axios.post(getApiUrl(API_CONFIG.ORDERS.ACCOUNT_SEARCH), accountSearchPayload);
        setApiData(response.data.data);
       // console.log("API Data:", response.data.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [searchInput]);

  // Fetch account details and transaction details when an account is selected
  useEffect(() => {
    const fetchAccountDetails = async () => {
      if (!selectedAccountId) {
        setAccountDetails(null);
        setTransactionDetails(null);
        return;
      }

      try {
        // Fetch account details
        const accountPayload = {
          accountID: selectedAccountId,
        };

      //  console.log("📋 Fetching account details for ID:", selectedAccountId);
      //  console.log("📋 Account Details Payload:", JSON.stringify(accountPayload, null, 2));

        const accountResponse = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES_PORTFOLIO.EQAccountPortfolioWithSummary),
          accountPayload
        );

        if (accountResponse.data.status === "Ok" && accountResponse.data.data && accountResponse.data.data.length > 0) {
          setAccountDetails(accountResponse.data.data[0]);
          console.log("✅ Account Details:", accountResponse.data.data[0]);
        } else {
          console.warn("⚠️ No account details found for ID:", selectedAccountId);
          setAccountDetails(null);
        }

  

      } catch (error) {
        console.error("❌ Error fetching account or transaction details:", error);
        setAccountDetails(null);
        setTransactionDetails(null);
      }
    };

    fetchAccountDetails();
  }, [selectedAccountId, fromDate, toDate]); // Re-run when selectedAccountId, fromDate, or toDate changes

  // Handle account selection from SearchBoxField
  const handleAccountSelect = (selectedItem) => {
    if (selectedItem && selectedItem.ID) {
      setSelectedAccountId(selectedItem.ID);
      console.log("🔍 Account selected:", selectedItem);
    } else {
      setSelectedAccountId(null);
      setAccountDetails(null);
      setTransactionDetails(null);
    }
  };

  // Format API data for SearchBoxField
  const products = apiData.map((item) => ({
    ID: item.id,
    Name: item.name || item.actualBalance || `Account ${item.availableBalance}`,
    name: item.name,
    accountTypeName: item.accountTypeName,
    availableBalance: item.availableBalance,
    actualBalance: item.actualBalance,
  }));

  // Use accountDetails if available, otherwise fall back to default values
  const displayData = accountDetails || {};

  return (
    <div className="transactions-container">
      <Card className="col-span-4">
       
        <CardContent>
          
         
         
          <DatePickersInRow
                      label1="Start Date"
            value1={fromDate}
            onChange1={setFromDate}


            label2="End Date"
            value2={toDate}
            onChange2={setToDate}
          />
        </CardContent>
      </Card>

      <EQPerfomanceListGrid
        onSelectOrder={setSelectedOrder}
        selectedOrder={selectedOrder}
        selectedAccountId={selectedAccountId}
        fromDate={fromDate}
        toDate={toDate}
        accountDetails={accountDetails} // Pass account details to grid   
      />
    </div>
  );
};

export default EQPerfomance;