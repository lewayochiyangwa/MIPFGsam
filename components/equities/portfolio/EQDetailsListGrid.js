import React, { useState, useEffect } from "react";
import SplitPane from "react-split-pane";

import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import SingleDatePickers from "../../orders/SingleDatePickers";
import CheckBoxFields from "../../orders/CheckBoxFields";
import DatePickersInRow from "../../orders/DatePickersInRow";
import SearchBoxField from "./SearchBoxField";
import EQDetailsCounterpartPortGrid from "./EQDetailsCounterpartPortGrid";
import { useSelector } from "react-redux";
import { Card, CardHeader, CardTitle, CardContent } 
from "@/components/ui/card";
import axios from "axios";
import PortfolioChart from "./portfolio_piechart";
import "./EQDetailsListGrid.css";
import {fetchCounterpartyAcc} from "@/components/reduxtuto/clientedit/countepartyAccSlice"
import { store } from "@/components/reduxtuto/store"

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const EQDetailsListGrid = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const [apiData, setApiData] = useState([]);
  const [accountDetails, setAccountDetails] = useState(null);
  const [transactionDetails, setTransactionDetails] = useState(null); // New state for transaction details
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const count = useSelector((state) => state.counter.value);
  const [isPositiveBalancesChecked, setIsPositiveBalancesChecked] = useState(false);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isUnsettledChecked, setIsUnsettledChecked] = useState(false);
  const [isSettledChecked, setIsSettledChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [portfolioData, setPortfolioData] = useState([]);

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
        
        let filteredData = response.data.data;
        
        // Filter for positive balances if checkbox is checked
        if (isPositiveBalancesChecked) {
          filteredData = response.data.data.filter((item) => {
            const availableBalance = parseFloat(item.availableBalance) || 0;
            const actualCredit = parseFloat(item.actualBalance) || 0;
            return availableBalance > 0 || actualCredit > 0;
          });
          console.log("🔍 Filtered positive balances:", filteredData);
        }
        
        setApiData(filteredData);
        console.log("API Data:", filteredData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [searchInput, isPositiveBalancesChecked]);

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
               store.dispatch(fetchCounterpartyAcc(accountResponse.data.data[0]))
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
    <div className="transactions-container w-full">
      {((displayData.actualBalance || displayData.availableBalance) > 0 || (displayData.actualBalance || displayData.availableBalance) < 0) ? (
      <div className="w-full p-4  text-gray-500">
         <SplitPane className="w-full p-4" split="vertical" minSize={700}>
          <div className="left-pane-grid pl-2 pr-2 ">
            <SearchBoxField
              name="Search Accounts"
              products={products}
              onSearch={(value) => setSearchInput(value)}
              onSelect={handleAccountSelect}
            />
            
            <CheckBoxFields
              name="Show Positive Balances"
              checked={isPositiveBalancesChecked}
              onCheckedChange={setIsPositiveBalancesChecked}
            />
            
            <OrderDetailsTexts2
              name="Actual Balance"
              value={displayData.actualBalance?.toString() || "0"}
            />
            
            <OrderDetailsTexts2
              name="Available Balance"
              value={displayData.availableBalance?.toString() || "0"}
            />

            <OrderDetailsTexts2
              name="Portfolio"
              value={displayData.availableBalance?.toString() || "0"}
            />
           
            <SingleDatePickers
              label1="Value Date"
              value1={fromDate}
              onChange1={setFromDate}
            />

            <EQDetailsCounterpartPortGrid
              onSelectOrder={setSelectedOrder}
              selectedOrder={selectedOrder}
              selectedAccountId={selectedAccountId}
              fromDate={fromDate}
              toDate={toDate}
              accountDetails={accountDetails}
              onPortfolioDataChange={setPortfolioData}
            />
          </div>
          
          <div className="right-pane-grid pl-2 pr-2 ">
            {/* Right pane content goes here */}
            <PortfolioChart dataSource={portfolioData} />
          </div>
        </SplitPane>
      </div>
       
      ) : (
        <div className="w-full p-4 text-gray-500">
                   <SearchBoxField
              name="Search Accounts"
              products={products}
              onSearch={(value) => setSearchInput(value)}
              onSelect={handleAccountSelect}
            />
            
            <CheckBoxFields
              name="Show Positive Balances"
              checked={isPositiveBalancesChecked}
              onCheckedChange={setIsPositiveBalancesChecked}
            />
            
            <OrderDetailsTexts2
              name="Actual Balance"
              value={displayData.actualBalance?.toString() || "0"}
            />
            
            <OrderDetailsTexts2
              name="Available Balance"
              value={displayData.availableBalance?.toString() || "0"}
            />

            <OrderDetailsTexts2
              name="Portfolio"
              value={displayData.availableBalance?.toString() || "0"}
            />
           
            <SingleDatePickers
              label1="Value Date"
              value1={fromDate}
              onChange1={setFromDate}
            />

            <EQDetailsCounterpartPortGrid
              onSelectOrder={setSelectedOrder}
              selectedOrder={selectedOrder}
              selectedAccountId={selectedAccountId}
              fromDate={fromDate}
              toDate={toDate}
              accountDetails={accountDetails}
            />
        </div>
      )}
    </div>
  );
};

export default EQDetailsListGrid;