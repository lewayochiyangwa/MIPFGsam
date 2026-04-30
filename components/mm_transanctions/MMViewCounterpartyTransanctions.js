import React, { useState, useEffect } from "react";
import SplitPane from "react-split-pane";
import "./MMViewClientTransanctions.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts from "../orders/OrderDetailsTexts";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import CheckBoxFields from "../orders/CheckBoxFields";
import DatePickersInRow from "./DatePickersInRow";
import SearchBoxField from "./SearchBoxField";
import MMViewClientTransGrid from "./MMViewClientTransGrid";
import { useSelector } from "react-redux";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import axios from "axios";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const MMViewCounterpartyTransanctions = () => {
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
          eqAllowTransaction: false,
          eqAllowSettlement: false,
          mmAllowPlacement: true,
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
          usedOnly: true,
        };

      //  console.log("📋 POSTMAN TEST PAYLOAD:", JSON.stringify(accountSearchPayload, null, 2));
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

        console.log("📋 Fetching account details for ID:", selectedAccountId);
        console.log("📋 Account Details Payload:", JSON.stringify(accountPayload, null, 2));

        const accountResponse = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.ACCOUNT),
          accountPayload
        );

        if (accountResponse.data.status === "Ok" && accountResponse.data.data && accountResponse.data.data.length > 0) {
          setAccountDetails(accountResponse.data.data[0]);
          console.log("✅ Account Details:", accountResponse.data.data[0]);
        } else {
          console.warn("⚠️ No account details found for ID:", selectedAccountId);
          setAccountDetails(null);
        }

        // Fetch transaction details
        const transactionPayload = {
          accountID: selectedAccountId,
          // Add additional filters if needed, e.g., date range
          fromDate: fromDate ? fromDate.toISOString() : null,
          toDate: toDate ? toDate.toISOString() : null,
        };

        console.log("📋 Fetching transaction details for ID:", selectedAccountId);
        console.log("📋 Transaction Details Payload:", JSON.stringify(transactionPayload, null, 2));

        const transactionResponse = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.ACCOUNT), // New endpoint
          transactionPayload
        );

        if (transactionResponse.data.status === "Ok" && transactionResponse.data.data) {
          setTransactionDetails(transactionResponse.data.data);
          console.log("✅ Transaction Details:", transactionResponse.data.data);
        } else {
          console.warn("⚠️ No transaction details found for ID:", selectedAccountId);
          setTransactionDetails(null);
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
  }));

  // Use accountDetails if available, otherwise fall back to default values
  const displayData = accountDetails || {};

  return (
    <div className="transactions-container">
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent>
          <SearchBoxField
            name="Search Accounts"
            products={products}
            onSearch={(value) => setSearchInput(value)}
            onSelect={handleAccountSelect}
          />
          <OrderDetailsTexts2
            name="Account Type"
            value={displayData.accountTypeName || "N/A"}
            name2="Actual Balance"
            value2={displayData.actualBalance?.toString() || "0"}
          />
          <OrderDetailsTexts2
            name="Account No."
            value={displayData.accountNo || "N/A"}
            name2="Available Balance"
            value2={displayData.availableBalance?.toString() || "0"}
          />
          <OrderDetailsTexts2
            name="Client Type"
            value={displayData.counterpartyTypeName || displayData.counterpartyType || "N/A"}
            name2="Credit Limit"
            value2={displayData.creditLimit?.toString() || "0"}
          />
          <OrderDetailsTexts2
            name="Custodial Group"
            value={displayData.custodialGroupName || "N/A"}
            name2="Debit Limit"
            value2={displayData.debitLimit?.toString() || "0"}
          />
          <DatePickersInRow
            label1="From Date"
            label2="To Date"
            value1={fromDate}
            value2={toDate}
            onChange1={setFromDate}
            onChange2={setToDate}
          />
        </CardContent>
      </Card>

      <MMViewClientTransGrid
        onSelectOrder={setSelectedOrder}
        selectedOrder={selectedOrder}
        selectedAccountId={selectedAccountId}
        fromDate={fromDate}
        toDate={toDate}
        transactionDetails={transactionDetails} // Pass transaction details to grid
        filters={{
          showConfirmed: isConfirmedChecked,
          showRejected: isRejectedChecked,
          showUnsettled: isUnsettledChecked,
          showSettled: isSettledChecked,
          fromDate: fromDate,
          toDate: toDate,
        }}
      />
    </div>
  );
};

export default MMViewCounterpartyTransanctions;