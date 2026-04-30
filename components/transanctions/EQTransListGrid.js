import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";
import Modal from "react-modal";
import { Button as ShadcnButton } from "@/components/ui/button";
import InLineCheckFieldsFields from "../orders/InLineCheckFieldsFields";
import CheckBoxFields from "../orders/CheckBoxFields";
import {
  FaSyncAlt,
  FaEdit,
  FaTimes,
  FaCheck,
  FaSearch,
  FaFileAlt,
  FaCalculator,
  FaSave,
  FaBan,
  FaChessQueen,
  FaChessKing,
  FaMoneyCheck,
} from "react-icons/fa";
import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  RequiredRule,
  FilterRow,
  SearchPanel,
  GroupPanel,
  Selection,
  Summary,
  GroupItem,
  Editing,
  Grouping,
  Toolbar,
  Item,
  MasterDetail,
  Export,
} from "devextreme-react/data-grid";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
// ✅ Fixed: Import ContextMenu from its own module
import ContextMenu from "devextreme-react/context-menu";

import { Button } from "devextreme-react/button";

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle, TriangleAlert } from "lucide-react";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import CounterSearchGrid from "./CounterSearchGrid";

const exportFormats = ["xlsx", "pdf"];

function SelectedEmployee(props) {
  if (props.employee) {
    return (
      <p id="selected-employee">Selected employee: {props.employee.FullName}</p>
    );
  }
  return null;
}

function DetailSection(props) {
  const order = props.data.data;
  return (
    <div style={{ padding: "5px", margin: "0", backgroundColor: "#f9f9f9" }}>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}
      >
        <div>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Instrument Type:</strong> {order.instrumentTypeName}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Value Date:</strong> {order.valueDate}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Tenor:</strong> {order.tenor}
          </p>
        </div>
      </div>
    </div>
  );
}

function StatusCell(props) {
  const data = props.data;

  if (data.confirmed) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CheckCircle2 size={20} color="green" />
      </div>
    );
  } else if (data.rejected) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <XCircle size={20} color="red" />
      </div>
    );
  } else {
    console.log("No status for data:", data);
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <TriangleAlert size={20} color="yellow" />
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span style={{ fontSize: "12px", color: "#999" }}>-</span>
    </div>
  );
}

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Main sheet");
    exportDataGrid({
      worksheet: worksheet,
      component: e.component,
    }).then(function () {
      workbook.xlsx.writeBuffer().then(function (buffer) {
        saveAs(
          new Blob([buffer], { type: "application/octet-stream" }),
          "DataGrid.xlsx",
        );
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({
      jsPDFDocument: doc,
      component: e.component,
    }).then(() => {
      doc.save("DataGrid.pdf");
    });
  }
}

function MMTransListGrid(props) {
    const [isFilterChecked, setIsFilterChecked] = useState(true);
     const [isDebitChecked, setIsDebitChecked] = useState(false);
      const [isCreditChecked, setIsCreditChecked] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const [dealer, setDealerInput] = useState("");

     const [lastSelectedRowId, setLastSelectedRowId] = useState(null);
     const [isLoading, setIsLoading] = useState(false); 

 

  const handleInput = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle number inputs specifically
  const handleNumberInput = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value === "" ? 0 : parseInt(value),
    }));
  };

  //===============STARTS RejectionReasonType==================
   const [selectedRejectionReasonType, setSelectedRejectionReasonType] = useState(9);

    const clientParamsState = useSelector((state) => state.clientparams);
    const rejectionReasonTypeRawData = clientParamsState?.data?.RejectionReasonType || [];
    const rejectionReasonTypeOptions = React.useMemo(() => {
      console.log("Mapping RejectionReasonType for Dropdown:", rejectionReasonTypeRawData);
      const formatted = rejectionReasonTypeRawData.map((item) => ({
        label: item.reason,
        value: item.type,
      }));
      console.log("✅ Formatted Rejection Reason Type Options:", formatted);
      return formatted;
    }, [rejectionReasonTypeRawData]);

      const handleRejectionReasonTypeSelect = (newValue) => {
    setSelectedRejectionReasonType(Number(newValue));
    console.log("Selected Rejection Reason Type ID:", newValue);
  };

    //=============RejectionReasonType ENDS====================
  //===============STARTS TransactionType==================
   const [selectedTransactionType, setSelectedTransactionType] = useState(9);

    const transactionTypeRawData = clientParamsState?.data?.TransactionType || [];
    const transactionTypeOptions = React.useMemo(() => {
      console.log("Mapping TransactionType for Dropdown:", transactionTypeRawData);
      const formatted = transactionTypeRawData.map((item) => ({
        label: item.name,
        value: item.type,
      }));
      console.log("✅ Formatted Transaction Type Options:", formatted);
      return formatted;
    }, [transactionTypeRawData]);

      const handleTransactionTypeSelect = (newValue) => {
    setSelectedTransactionType(Number(newValue));
    console.log("Selected Transaction Type ID:", newValue);
  };

    //=============TransactionType ENDS====================


      //===============STARTS Currency==================
   const [selectedCurrencyType, setSelectedCurrencyType] = useState(9);

    const currencyTypeRawData = clientParamsState?.data?.Currency || [];
    const currencyTypeOptions = React.useMemo(() => {
      console.log("Mapping CurrencyType for Dropdown:", currencyTypeRawData);
      const formatted = currencyTypeRawData.map((item) => ({
        label: item.reason,
        value: item.id,
      }));
      console.log("✅ Formatted Currency Type Options:", formatted);
      return formatted;
    }, [currencyTypeRawData]);

      const handleCurrencyTypeSelect = (newValue) => {
    setSelectedCurrencyType(Number(newValue));
    console.log("Selected Currency Type ID:", newValue);
  };

    //=============Currency ENDS====================




          //===============STARTS Payment Type==================
   const [selectedPaymentType, setSelectedPaymentType] = useState(9);

    const paymentTypeRawData = clientParamsState?.data?.PaymentType || [];
    const paymentTypeOptions = React.useMemo(() => {
      console.log("Mapping PaymentType for Dropdown:", paymentTypeRawData);
      const formatted = paymentTypeRawData.map((item) => ({
        label: item.name,
        value: item.type,
      }));
      console.log("✅ Formatted Payment Type Options:", formatted);
      return formatted;
    }, [paymentTypeRawData]);

      const handlePaymentTypeSelect = (newValue) => {
    setSelectedPaymentType(Number(newValue));
    console.log("Selected Payment Type ID:", newValue);
  };

    //=============Payment Type ENDS====================

    //=============================================
// First, add this state near your other state declarations
const [balancingAccountOptions, setBalancingAccountOptions] = useState([]);
const [selectedBalancingAccount, setSelectedBalancingAccount] = useState("");

// Add this useEffect to fetch balancing account data
useEffect(() => {
  const fetchBalancingAccounts = async () => {
    try {
      const response = await axios.get(
        getApiUrl(API_CONFIG.TRANSACTION.BALANCING_ACCOUNT)
        //"https://localhost:44356/api/transaction/Transactions/BalancingAccountDetails"
      );
      
      if (response.data && response.data.status === "Ok" && response.data.data) {
        // Format the data for dropdown options
        const formattedOptions = response.data.data.map((account) => ({
          label: account.longAccountNo || account.accountNo,
          value: account.id.toString(),
          accountData: account // Store full account data if needed
        }));
        
        setBalancingAccountOptions(formattedOptions);
        console.log("✅ Balancing Account Options:", formattedOptions);
      }
    } catch (error) {
      console.error("❌ Error fetching balancing accounts:", error);
      setBalancingAccountOptions([]);
    }
  };

  fetchBalancingAccounts();
}, []); // Empty dependency array to run only once on mount

// Add handler for balancing account selection
const handleBalancingAccountSelect = (newValue) => {
  setSelectedBalancingAccount(newValue);
  console.log("Selected Balancing Account ID:", newValue);
  
  // Optional: If you need to access the full account data
  const selectedAccount = balancingAccountOptions.find(
    (acc) => acc.value === newValue
  );
  if (selectedAccount) {
    console.log("Selected Account Data:", selectedAccount.accountData);
  }
};



    //============================================
    
    

    

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };

  const dealerInput = (e) => {
    setDealerInput(e.target.value);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
  };

  //============================
const [isRejectionModalOpen, setIsRejectionModalOpen] = useState(false);
  const handleRejectionOpenModal = () => setIsRejectionModalOpen(true);
  const handleRejectionCloseModal = () => {
    setIsRejectionModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
  };


  const [isAlertRejectionModalOpen, setIsAlertRejectionModalOpen] = useState(false);
  const handleAlertRejectionOpenModal = () => setIsAlertRejectionModalOpen(true);
  const handleAlertRejectionCloseModal = () => {
    setIsAlertRejectionModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
  };

  const [isAlertReverseRejectionModalOpen, setIsAlertReverseRejectionModalOpen] = useState(false);
    const handleAlertReverseRejectionOpenModal = () => setIsAlertReverseRejectionModalOpen(true);
  const handleAlertReverseRejectionCloseModal = () => {
    setIsAlertReverseRejectionModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
  };
  //========================

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    if (isSearchActive) setIsSearchActive(false);
  };

  const dataGridRef = useRef(null);

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      console.log("Selected order:", employee);
      store.dispatch(incrementByAmount(employee));

      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);


  //===========Saving================
  // First, update your formData state to include all required fields:
const [formData, setFormData] = useState({
  dealID:null,
  dealType:null,
  dealEvent:null,
  accountID: 0,
  transactionType: 0,
  creditAmount: 0,
  debitAmount: 0,
  balancingAccountID: 0,
  valueDate: "",
  paymentType: 0,
  instruction: "",
  autoConfirm: true,
  equities: true,
  unitTrust: true,
  referenceTransactionID: 0,
  tenor: 0,
  currencyID: 0,
  conversionRate: 0,
  property: true,
  // Additional fields from your UI
  loginName: "",
  fullName: "",
  password: "",
  userGroup: 0,
  branchID: 0,
  emailAddress: "",
  limit: 0,
  maximumTotalPlacements: 0,
  defaultModule: "",
  allowEquities: false,
  allowUnitTrusts: false,
  allowMoneyMarket: false,
  allowProperty: false,
  active: false,
  securityAdministrator: false,
  administrator: false,
  superUser: false,
  showSignature: false,
  userID: 0,
  update: false,
  delete: false,
  // Transaction Details fields
  amount: "",
  convertedAmount: "",
  rate: "",
  creditDebit: "",
  signatory: "",
  comment: "",
  edit: "",
});

// Add state for other form fields
const [transactionData, setTransactionData] = useState({
  valueDate: "",
  amount: 0,
  convertedAmount: 0,
  rate: 0,
  creditDebit: "",
  signatory: "",
  comment: "",
});

// Update your handlers to also update transactionData
const handleTransactionInput = (e) => {
  const { name, value } = e.target;
  setTransactionData((prev) => ({
    ...prev,
    [name]: value,
  }));
};

// Create the handleSave function
const handleSave = async () => {
  try {
    // Validate required fields
    /*if (!accountData?.[0]?.accountID) {
      alert("Please select an account first");
      return;
    }*/

    if (!selectedTransactionType) {
      alert("Please select a transaction type");
      return;
    }

   /* if (!selectedBalancingAccount) {
      alert("Please select a balancing account");
      return;
    }*/

    // Prepare the payload according to the API specification
    // Use formData.amount (from Amount input field) and transactionData.creditDebit (from checkbox)
    
    // Debug logging
    console.log("🔍 DEBUG - formData.amount:", formData.amount);
    console.log("🔍 DEBUG - formData.rate:", formData.rate);
    console.log("🔍 DEBUG - transactionData.creditDebit:", transactionData.creditDebit);
    console.log("🔍 DEBUG - isCreditChecked:", isCreditChecked);
    console.log("🔍 DEBUG - isDebitChecked:", isDebitChecked);
    
    const payload = {
      dealID: 0,
      dealType: 0,
      dealEvent: 0,
      accountID: accountData?.[0]?.id || 0,   // ← make sure this is correct
      transactionType: selectedTransactionType,
      creditAmount: isCreditChecked ? parseFloat(formData.amount) || 0 : 0,
      debitAmount:  isDebitChecked  ? parseFloat(formData.amount) || 0 : 0,
      balancingAccountID: parseInt(selectedBalancingAccount) || 0,
      valueDate: formData.valueDate 
        ? new Date(formData.valueDate).toISOString() 
        : new Date().toISOString(),
      paymentType: selectedPaymentType,
      instruction: formData.comment || "",
      autoConfirm: false,
      equities: true,
      unitTrust: false,
      referenceTransactionID: 0,
      tenor: 0,
      currencyID: selectedCurrencyType,
      conversionRate: parseFloat(formData.rate) || 0,
      property: false,
    };


    console.log("📤 Sending transaction payload:", JSON.stringify(payload, null, 2));

    // Send the POST request
    const response = await axios.post(
      getApiUrl(API_CONFIG.EQTRANSACTION.CREATE), // Make sure to add this to your API_CONFIG
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data && response.data.status === "Ok") {
      console.log("✅ Transaction created successfully:", response.data);
      //alert("Transaction saved successfully!");
      
      handleCloseModal();
      resetForm();
      await refetchGridData();
    } else {
      console.error("❌ Error creating transaction:", response.data);
      alert(`Failed to save transaction: ${response.data.message || "Unknown error"}`);
    }
  } catch (error) {
    console.error("❌ Error creating transaction:", error);
    alert(`Error: ${error.response?.data?.message || error.message || "Failed to save transaction"}`);
  }
};
const resetForm = () => {
  setFormData((prev) => ({
    ...prev,
    valueDate: "",
    amount: "",
    convertedAmount: "",
    rate: "",
    signatory: "",
    comment: "",
  }));
  setTransactionData({
    valueDate: "",
    amount: 0,
    convertedAmount: 0,
    rate: 0,
    creditDebit: "",
    signatory: "",
    comment: "",
  });
  setSelectedTransactionType(9);
  setSelectedPaymentType(9);
  setSelectedCurrencyType(9);
  setSelectedBalancingAccount("");
  setIsCreditChecked(false);
  setIsDebitChecked(false);
  store.dispatch(fetchAccountDetails([]));
};
  //==========================

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

    const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const orderListPayload = {
        filter: false,
      };

      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQTRANS_LIST),
        orderListPayload
      );

      if (response.data && response.data.data) {
       // setRawData(response.data.data);
        setApiData(response.data.data);
        console.log("✅ ALLOCATION ITEM List Data Refreshed:", response.data.data);
        
        // Refocus on the last selected row if it still exists
        if (lastSelectedRowId && dataGridRef.current?.instance) {
          setTimeout(() => {
            const gridInstance = dataGridRef.current?.instance;
            const rowIndex = response.data.data.findIndex(row => row.id === lastSelectedRowId);
            if (rowIndex !== -1) {
              gridInstance.selectRowsByIndexes([rowIndex]);
            }
          }, 100);
        }
      } else {
       // setRawData([]);
        setApiData([]);
      }
    } catch (error) {
      console.error("❌ Error refetching grid data:", error);
    //  setRawData([]);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [lastSelectedRowId]);

  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    handleOpenModal();
  }, []);

  const handleGoToPlacement = useCallback((rowData) => {
    console.log("✅ Go To Placement clicked for:", rowData);

  }, []);

  const handleConfirm = useCallback(async (rowData) => {
    console.log("✅ Confirm clicked for:", rowData);
        console.log("✅ Un Confirm Order clicked for:", rowData);
     setLastSelectedRowId(rowData.id); 
     try {
    const payload = {
      transactionID:rowData.id,
    };

    const response = await fetch(getApiUrl(API_CONFIG.EQTRANSACTION.TRANS_CONFIRM), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    console.log("✅ URL :", getApiUrl(API_CONFIG.EQTRANSACTION.TRANS_CONFIRM));
    console.log("✅ POST JSON :", payload);
    console.log("✅ UNCONFIRM RESULT JSON :", result);
    if (result.status === "Ok") {
      console.log("✅ Transaction confirmed successfully:", result.message);
      alert(`Transaction ${rowData.id || rowData.id} confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }

  }, [refetchGridData]);

  const handleUnConfirm = useCallback(async(rowData) => {
    console.log("✅ Un Confirm Order clicked for:", rowData);
     setLastSelectedRowId(rowData.id); 
     try {
    const payload = {
      transactionID:rowData.id,
    };

    const response = await fetch(getApiUrl(API_CONFIG.EQTRANSACTION.TRANS_UNCONFIRM), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    console.log("✅ URL :", getApiUrl(API_CONFIG.EQTRANSACTION.TRANS_UNCONFIRM));
    console.log("✅ POST JSON :", payload);
    console.log("✅ UNCONFIRM RESULT JSON :", result);
    if (result.status === "Ok") {
      console.log("✅ Transaction confirmed successfully:", result.message);
      alert(`Transaction ${rowData.id || rowData.id} Un-confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
  }, [refetchGridData]);

    const handleReject = useCallback(async(rowData) => {
    setLastSelectedRowId(rowData.id); 
    handleAlertRejectionOpenModal();
  
  }, []);
    const handleAlertReject = useCallback(async() => {

     try {
    const payload = {
      transactionID:lastSelectedRowId,
    };

    const response = await fetch(getApiUrl(API_CONFIG.EQTRANSACTION.TRANS_REJECT), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    console.log("✅ URL :", getApiUrl(API_CONFIG.EQTRANSACTION.TRANS_REJECT));
    console.log("✅ POST JSON :", payload);
    console.log("✅ UNCONFIRM RESULT JSON :", result);
    if (result.status === "Ok") {
      console.log("✅ Transaction confirmed successfully:", result.message);
     // alert(`Transaction ${rowData.id || rowData.id} Un-confirmed successfully!`);
      // Refetch grid and refocus
      handleAlertRejectionCloseModal();
      handleRejectionOpenModal();
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
  }, [refetchGridData]);


  const handleUnReject = useCallback((rowData) => {
    console.log("✅ Un Reject Order clicked for:", rowData);
     setLastSelectedRowId(rowData.id); 
   handleAlertReverseRejectionOpenModal();
  }, []);

  
  const handleAlertReverseReject = async () => {
         try {
    const payload = {
      transactionID:lastSelectedRowId,
    };

    const response = await fetch(getApiUrl(API_CONFIG.EQTRANSACTION.TRANS_UNREJECT), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    console.log("✅ URL :", getApiUrl(API_CONFIG.EQTRANSACTION.TRANS_UNREJECT));
    console.log("✅ POST JSON :", payload);
    console.log("✅ UNCONFIRM RESULT JSON :", result);
    if (result.status === "Ok") {
      console.log("✅ Transaction confirmed successfully:", result.message);
     // alert(`Transaction ${rowData.id || rowData.id} Un-confirmed successfully!`);
      // Refetch grid and refocus
      handleAlertReverseRejectionCloseModal();
     
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
 
};

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
    // TODO: Implement actual export logic
  }, []);

  const onRowClick = useCallback(
    (e) => {
      // Single click - select the row and pass data to parent
      if (e.data) {
        console.log("✅ Row clicked:", e.data);
        setSelectedEmployee(e.data);
        if (props.onSelectOrder) {
          props.onSelectOrder(e.data);
        }
      }

      if (e.event && e.event.button === 2) {
        // Right-click
        e.event.preventDefault(); // Prevent default context menu
        if (e.data) {
          console.log("✅ Right-click detected on row:", e.data);
          setSelectedRow(e.data);
          const gridInstance = dataGridRef.current?.instance;
          if (gridInstance) {
            gridInstance.selectRowsByIndexes([e.rowIndex]); // Select the row
          }
          // Show context menu at click position
          const contextMenuInstance = contextMenuRef.current?.instance;
          if (contextMenuInstance) {
            console.log(
              "📍 Showing context menu at:",
              e.event.pageX,
              e.event.pageY,
            );
            contextMenuInstance.show({
              x: e.event.pageX,
              y: e.event.pageY,
            });
          } else {
            console.error("❌ Context menu instance not found");
          }
        }
      }
    },
    [props],
  );

  // Right-click handler — now using onContextMenuPreparing
  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];

      // Only show menu on row right-click
      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;
        const isConfirmed = data.confirmed === true;
        const isRejected = data.rejected === true;

        e.items.push(
          {
            text: "New Transaction",
            icon: "plus",
            onClick: () => handleNewOrder(e.row.data),
          },
          
          {
            text: "Confirm Transaction",
            icon: "check",
            onClick: () => handleConfirm(e.row.data),
            disabled: isConfirmed,
          },
          {
            text: "Un-Confirm Transaction",
            icon: "undo",
            onClick: () => handleUnConfirm(e.row.data),
          },
          {
            text: "Reject Transaction",
            icon: "close",
            onClick: () => handleReject(e.row.data),
            disabled: isRejected,
          },
          {
            text: "Un Reject Order",
            icon: "redo",
            onClick: () => handleUnReject(e.row.data),
          },
          {
            text: "Export to Excel",
            icon: "export",
            onClick: () => handleExportToExcel(e.row.data),
          },
        );

        setSelectedRow(e.row.data);
      }
    },
    [
      handleNewOrder,
      handleGoToPlacement,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExportToExcel,
    ],
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Transaction":
            handleNewOrder(selectedRow);
            break;
         
          case "Confirm Transaction":
            handleConfirm(selectedRow);
            break;
          case "Un-Confirm Transaction":
            handleUnConfirm(selectedRow);
            break;
          case "Reject Transaction":
            handleReject(selectedRow);
            break;
          case "Un Reject Transaction":
            handleUnReject(selectedRow);
            break;
          case "Export to Excel":
            handleExportToExcel(selectedRow);
            break;
          default:
            break;
        }
      }
    },
    [
      selectedRow,
      handleNewOrder,
      handleGoToPlacement,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExportToExcel,
    ],
  );



  useEffect(() => {
    const fetchData = async () => {
      try {
        const orderListPayload = {
          filter: false,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2),
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES.EQTRANS_LIST),
          orderListPayload,
        );

        if (response.data && response.data.data) {
          let filteredData = response.data.data;

          // Apply filters if any are selected
          if (
            props.filters &&
            (props.filters.showConfirmed ||
              props.filters.showRejected ||
              props.filters.showUnsettled ||
              props.filters.showSettled ||
              props.filters.fromDate ||
              props.filters.toDate)
          ) {
            filteredData = filteredData.filter((order) => {
              let passesFilter = false;

              // Status-based filters (OR logic)
              const hasStatusFilter =
                props.filters.showConfirmed ||
                props.filters.showRejected ||
                props.filters.showUnsettled ||
                props.filters.showSettled;

              if (hasStatusFilter) {
                // If showing confirmed orders and this is confirmed
                if (props.filters.showConfirmed && order.confirmed === true) {
                  passesFilter = true;
                }
                // If showing rejected orders and this is rejected
                if (props.filters.showRejected && order.rejected === true) {
                  passesFilter = true;
                }
                // If showing unsettled orders (not settled)
                if (props.filters.showUnsettled && order.settled !== true) {
                  passesFilter = true;
                }
                // If showing settled orders
                if (props.filters.showSettled && order.settled === true) {
                  passesFilter = true;
                }
              } else {
                passesFilter = true; // If no status filters, pass by default
              }

              // Date range filtering (AND logic)
              if (
                passesFilter &&
                (props.filters.fromDate || props.filters.toDate)
              ) {
                const orderDate = new Date(order.creationDate);

                if (props.filters.fromDate) {
                  const fromDate = new Date(props.filters.fromDate);
                  fromDate.setHours(0, 0, 0, 0); // Set to start of day
                  if (orderDate < fromDate) {
                    passesFilter = false;
                  }
                }

                if (props.filters.toDate && passesFilter) {
                  const toDate = new Date(props.filters.toDate);
                  toDate.setHours(23, 59, 59, 999); // Set to end of day
                  if (orderDate > toDate) {
                    passesFilter = false;
                  }
                }
              }

              return passesFilter;
            });
          }

          setApiData(filteredData);
          // console.log("✅ Order List Data:", filteredData);
        } else {
          console.warn("No data found in response");
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ Error fetching order list:", error);
        setApiData([]);
      }
    };

    fetchData();
  }, [props.filters]);

  const contextMenuRef = useRef(null);

  return (
    <div className="App">
      <DataGrid
        ref={dataGridRef}
        id="dataGridCounterSearch"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onSelectionChanged={selectEmployee}
        onRowClick={onRowClick} // ✅ This enables right-click detection
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
         height="calc(100vh - 200px)" // Grid Fixed Height
      >
        <ColumnChooser enabled={true} mode="select" />
        <Column dataField="id" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="confirmed"
          caption="Status"
          width={40}
          allowHiding={true}
          visible={true}
          cellRender={StatusCell}
          allowSorting={false}
        ></Column>

        <Column dataField="date" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>

        
         <Column
          dataField="longName"
          caption="Client Name"
          allowHiding={true}
          visible={true}
          width={200}
        ></Column>

        

        <Column
          dataField="clientNo"
          allowHiding={true}
          visible={true}
          width={50}
        >
          <RequiredRule />
        </Column>

        
        <Column
          dataField="transactionTypeName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="currencyDebitAmount"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="currencyCreditAmount"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="currencyConversionRate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="currCode"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="amount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="creditAmount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="debitAmount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
      
        <Column
          dataField="searchName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="accountID"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="accountNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balancingAccountID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balancingAccountName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balAccountNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balBank"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balBranchName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="userID" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="rejected"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="rejectionReason"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="paymentType"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="paymentTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="valueDate"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="signatoryName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="bankAccountName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="bankAccountNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="bankName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="status" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="transactionInstruction"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="referenceTransactionID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="sendSMS"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>

        <MasterDetail
          enabled={true}
          component={DetailSection}
          defaultExpandedRows={[]}
          autoExpandAll={false}
        />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />

        <Selection mode="single" />

        <Toolbar>
          <Item name="groupPanel" />

          <Item location="before">
            <Button
              className="refresh-button"
              icon="refresh"
              hint="Refresh"
              onClick={refetchGridData}
            />
          </Item>
          <Item location="before">
            <Button
              className="add-button"
              icon="doc"
              hint="New"
              onClick={() => handleOpenModal()}
            />
          </Item>

         
          <Item location="before">
            <Button
              className="revert-button"
              icon="revert"
              hint={
                !props.selectedOrder
                  ? "Reject / Reverse"
                  : props.selectedOrder.confirmed
                  ? "Un-Confirm"
                  : props.selectedOrder.rejected
                  ? "Un-Reject"
                  : "Reject"
              }
              disabled={!props.selectedOrder}
              onClick={() => {
                if (!props.selectedOrder?.id) return;
                if (props.selectedOrder.confirmed) {
                  handleUnConfirm(props.selectedOrder);
                } else if (props.selectedOrder.rejected) {
                  handleUnReject(props.selectedOrder);
                } else {
                  handleReject(props.selectedOrder);
                }
              }}
            />
          </Item>
          <Item location="before">
            <Button
              className="check-button"
              icon="check"
              hint="Confirm"
              disabled={
                !props.selectedOrder || props.selectedOrder.confirmed === true
              }
              onClick={() => {
                if (props.selectedOrder?.id) {
                  console.log(
                    "Confirming transaction ID:",
                    props.selectedOrder.id,
                  );
                } else {
                  console.log("No transaction selected");
                }
              }}
            />
          </Item>
         
          <Item location="before" name="addRowButton" showText="always" />
          <Item location="before" name="columnChooserButton" />
          <Item location="before" name="searchPanel" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>

      {/* ✅ Standalone ContextMenu – now properly imported */}
      <ContextMenu
        ref={contextMenuRef}
        target="#dataGridCounterSearch"
        showEvent="none"
        hideOnOutsideClick={true}
        onItemClick={onContextMenuItemClick}
      />

      <SelectedEmployee employee={selectedEmployee} />

      {/* Transaction Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        {/* Windows-style title bar */}
        {/*<div style={{color:'white',padding:'5px 10px',display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:'13px',fontWeight:'600',userSelect:'none',flexShrink:0}}>
          <span>New Transaction</span>
          <button onClick={handleCloseModal} style={{background:'#dc2626',border:'none',color:'white',cursor:'pointer',width:'20px',height:'20px',display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'2px',fontSize:'16px',lineHeight:'1',padding:0}}>×</button>
        </div>*/}

           <div className="modal-header">
                            <span>New Transaction</span>
                        <button className="modal-close-btn" onClick={handleCloseModal}>
                          <FaTimes />
                        </button>
                      </div>
        

        <div style={{background:'#f3f4f6',overflowY:'auto',flex:1}}>

          {/* Search bar */}
          <form onSubmit={handleSearch} style={{padding:'5px 10px',display:'flex',gap:'4px',borderBottom:'1px solid #d1d5db',background:'#f3f4f6'}}>
            <input type="text" placeholder="Search account..." value={inputValue} onChange={handleInputChange}
              style={{flex:1,height:'24px',fontSize:'12px',border:'1px solid #999',padding:'0 6px',borderRadius:'2px'}} />
            <button type="submit" style={{height:'24px',padding:'0 12px',fontSize:'12px',background:'#e5e7eb',border:'1px solid #999',cursor:'pointer',borderRadius:'2px'}}>Search</button>
          </form>

          {isSearchActive && <CounterSearchGrid inputed={inputValue} />}

          {/* ── Account Details ── */}
          <div style={{background:'#b0b8c4',padding:'3px 10px',fontWeight:'bold',fontSize:'12px',borderTop:'1px solid #8a94a0',borderBottom:'1px solid #8a94a0'}}>Account Details</div>
          <div style={{padding:'6px 10px',background:'white',borderBottom:'1px solid #e5e7eb'}}>
            {/* Account Name row */}
            <div style={{display:'flex',alignItems:'center',gap:'6px',marginBottom:'3px'}}>
              <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Account Name</span>
              <input readOnly value={accountData?.[0]?.accountName||''} style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',background:'white',boxSizing:'border-box'}} />
             
            </div>
            {/* Two-column info rows */}
            {[
              ['Client No.',      accountData?.[0]?.clientNo||'',                          'Actual Balance',    accountData?.[0]?.actualBalance?.toFixed(2)||'0.00'],
              ['Custodial Group', accountData?.[0]?.custodialGroupName||'',                'Available Balance', accountData?.[0]?.availableBalance?.toFixed(2)||'0.00'],
              ['Account Type',    accountData?.[0]?.accountTypeName||'',                   'Credit Limit',      accountData?.[0]?.actualCredit?.toFixed(2)||'0.00'],
              ['Account No.',     accountData?.[0]?.accountNo||'',                         'Currency',          accountData?.[0]?.currCode||''],
            ].map(([l1,v1,l2,v2],i) => (
              <div key={i} style={{display:'grid',gridTemplateColumns:'1fr 1fr',marginBottom:'2px'}}>
                <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                  <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0,color:'#111'}}>{l1}</span>
                  <span style={{fontSize:'12px',color:'#111',fontWeight:'600'}}>{v1}</span>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                  <span style={{fontSize:'12px',color:'#111',flexShrink:0}}>{l2}</span>
                  <span style={{fontSize:'12px',color:'#111',fontWeight:'600',marginLeft:'6px'}}>{v2}</span>
                </div>
              </div>
            ))}
            <div style={{display:'flex',alignItems:'center',gap:'6px',marginTop:'2px'}}>
              <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0,color:'#111'}}>Special Instructions</span>
              <span style={{fontSize:'12px',color:'#111',fontWeight:'600'}}>{accountData?.[0]?.specialInstructions||''}</span>
            </div>
          </div>

          {/* ── Transaction Details ── */}
           
          <div style={{background:'#b0b8c4',padding:'3px 10px',fontWeight:'bold',fontSize:'12px',borderTop:'1px solid #8a94a0',borderBottom:'1px solid #8a94a0'}}>Transaction Details</div>
          <div style={{padding:'6px 10px',background:'white',borderBottom:'1px solid #e5e7eb'}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0 10px',alignItems:'start'}}>

              {/* Left: stacked form fields */}
              <div style={{display:'flex',flexDirection:'column',gap:'4px'}}>
                {/* Value Date */}
                <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                  <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Value Date</span>
                  <input type="date" name="valueDate" value={formData.valueDate} onChange={handleInput}
                    style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',boxSizing:'border-box'}} />
                </div>
                {/* Transaction Type */}
                <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                  <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Transaction Type</span>
                  <select value={selectedTransactionType} onChange={e=>handleTransactionTypeSelect(e.target.value)}
                    style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 2px',boxSizing:'border-box'}}>
                    {transactionTypeOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                {/* Credit / Debit checkboxes */}
                <div style={{display:'flex',alignItems:'center',gap:'16px',paddingLeft:'118px'}}>
                  <label style={{display:'flex',alignItems:'center',gap:'4px',fontSize:'12px',cursor:'pointer'}}>
                    <input type="checkbox" checked={isCreditChecked} onChange={e=>{
                      if(e.target.checked){setIsCreditChecked(true);setIsDebitChecked(false);setTransactionData(p=>({...p,creditDebit:'credit'}));}
                      else{setIsCreditChecked(false);setTransactionData(p=>({...p,creditDebit:''}));}
                    }} /> Credit
                  </label>
                  <label style={{display:'flex',alignItems:'center',gap:'4px',fontSize:'12px',cursor:'pointer'}}>
                    <input type="checkbox" checked={isDebitChecked} onChange={e=>{
                      if(e.target.checked){setIsDebitChecked(true);setIsCreditChecked(false);setTransactionData(p=>({...p,creditDebit:'debit'}));}
                      else{setIsDebitChecked(false);setTransactionData(p=>({...p,creditDebit:''}));}
                    }} /> Debit
                  </label>
                </div>
                {/* Currency / Rate / Edit */}
                <div style={{display:'flex',alignItems:'center',gap:'4px'}}>
                  <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Currency</span>
                  <select value={selectedCurrencyType} onChange={e=>handleCurrencyTypeSelect(e.target.value)}
                    style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 2px',boxSizing:'border-box'}}>
                    {currencyTypeOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <span style={{fontSize:'12px',marginLeft:'6px',flexShrink:0}}>Rate</span>
                  <input type="text" name="rate" value={formData.rate} onChange={handleInput}
                    style={{width:'50px',height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',textAlign:'right',flexShrink:0,boxSizing:'border-box'}} />
                  <label style={{display:'flex',alignItems:'center',gap:'3px',fontSize:'12px',cursor:'pointer',flexShrink:0,marginLeft:'4px'}}>
                    <input type="checkbox" checked={isFilterChecked} onChange={e=>setIsFilterChecked(e.target.checked)} /> Edit
                  </label>
                </div>
                {/* Amount / Converted Amount */}
                <div style={{display:'flex',alignItems:'center',gap:'4px'}}>
                  <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Amount</span>
                  <input type="text" name="amount" value={formData.amount} onChange={handleInput}
                    style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',boxSizing:'border-box'}} />
                  <span style={{fontSize:'12px',flexShrink:0,marginLeft:'4px',whiteSpace:'nowrap'}}>Converted Amount</span>
                  <input type="text" name="convertedAmount" value={formData.convertedAmount} onChange={handleInput}
                    style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',boxSizing:'border-box'}} />
                </div>
                {/* Payment Type */}
                <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                  <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Payment Type</span>
                  <select value={selectedPaymentType} onChange={e=>handlePaymentTypeSelect(e.target.value)}
                    style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 2px',boxSizing:'border-box'}}>
                    {paymentTypeOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                {/* Balancing Account */}
                <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                  <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Balancing Account</span>
                  <select value={selectedBalancingAccount} onChange={e=>handleBalancingAccountSelect(e.target.value)}
                    style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 2px',boxSizing:'border-box'}}>
                    {!selectedBalancingAccount && <option value="" disabled>Select</option>}
                    {balancingAccountOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                {/* Signatory */}
                <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                  <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Signatory</span>
                  <input type="text" name="signatory" value={formData.signatory} onChange={handleInput}
                    style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',boxSizing:'border-box'}} />
                </div>
                <div style={{paddingLeft:'118px',fontSize:'11px',color:'#666',fontStyle:'italic'}}>No mandate specified</div>
              </div>

              {/* Right: Comment textarea */}
              <div style={{display:'flex',flexDirection:'column',gap:'4px'}}>
                <span style={{fontSize:'12px'}}>Comment</span>
                <textarea name="comment" value={formData.comment} onChange={handleInput}
                  style={{flex:1,minHeight:'185px',resize:'vertical',fontSize:'12px',border:'1px solid #aaa',padding:'4px',borderRadius:'2px',fontFamily:'inherit',boxSizing:'border-box',width:'100%'}} />
              </div>
            </div>
          </div>

          {/* ── Alternate Payment Details ── */}
          <div style={{background:'#b0b8c4',padding:'3px 10px',fontWeight:'bold',fontSize:'12px',borderTop:'1px solid #8a94a0',borderBottom:'1px solid #8a94a0'}}>Alternate Payment Details</div>
          <div style={{padding:'6px 10px',background:'white',borderBottom:'1px solid #e5e7eb'}}>
            {[
              {label:'Name',        type:'text'},
              {label:'Bank Name',   type:'select'},
              {label:'Branch Name', type:'select'},
              {label:'Account No.', type:'text'},
            ].map(({label,type}) => (
              <div key={label} style={{display:'flex',alignItems:'center',gap:'6px',marginBottom:'4px'}}>
                <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>{label}</span>
                {type==='select'
                  ? <select disabled style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 2px',background:'#f5f5f5',boxSizing:'border-box'}}><option>0</option></select>
                  : <input type="text" disabled style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',background:'#f5f5f5',boxSizing:'border-box'}} />
                }
              </div>
            ))}
          </div>

          {/* ── Footer Buttons ── */}
          <div className="modal-actions flex gap-2 justify-end" style={{padding:'8px 12px',borderTop:'1px solid #e5e7eb',background:'#f3f4f6'}}>
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSave}
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
            {/* Rejection Modal */}
      <Modal
        isOpen={isRejectionModalOpen}
        onRequestClose={handleRejectionCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> REJECTION REASON
          </h2>
          <button className="modal-close-btn" onClick={handleRejectionCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Search Section */}
        

          <div className="inline-row">
        
             <InLineOrderDetailsDropdown
                name="Rejection Reason"
                value={selectedRejectionReasonType}
                options={rejectionReasonTypeOptions}
                onSelect={handleRejectionReasonTypeSelect}
              />
          </div>


                     <div className="inline-row mt-5">
     <InLineOrderDetailsFields
              name="Comment"
              dataKey="comment"
              placeholder="Enter comment"
              value={formData.comment}
              onInput={handleInput}
            />
           </div>

      

          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleRejectionCloseModal}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleRejectionCloseModal}
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>



                  {/* ALERT REJECTION */}
      <Modal
        isOpen={isAlertRejectionModalOpen}
        onRequestClose={handleAlertRejectionCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> ALERT REJECTION
          </h2>
          <button className="modal-close-btn" onClick={handleAlertRejectionCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Search Section */}
      
          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
               onClick={handleAlertReject}
            >
              <FaSave className="w-4 h-4 mr-2" /> Reject
            </ShadcnButton>
          </div>
        </div>
      </Modal>

                        {/* ALERT REVRSE REJECTION */}
      <Modal
        isOpen={isAlertReverseRejectionModalOpen}
        onRequestClose={handleAlertReverseRejectionCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> ALERT REVERSE REJECTION
          </h2>
          <button className="modal-close-btn" onClick={handleAlertReverseRejectionCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Search Section */}
      
          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
               onClick={handleAlertReverseReject}
            >
              <FaSave className="w-4 h-4 mr-2" /> Reverse Reject
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MMTransListGrid;
