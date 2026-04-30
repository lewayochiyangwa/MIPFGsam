import React, {
  useCallback,
  useEffect,
  useState,
  useRef,
  useMemo,
} from "react";
import "devextreme/dist/css/dx.light.css";
import Modal from "react-modal";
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
import {
  Badge,
  BriefcaseBusiness,
  ChessQueen,
  CreditCard,
  Image,
  Landmark,
  RefreshCcw,
  TriangleAlert,
} from "lucide-react";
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
import { IconGitBranch } from "@tabler/icons-react";
import { Button as ShadcnButton } from "@/components/ui/button";
import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel"; // ✅ Add LoadPanel
import CheckBoxFields from "../../orders/CheckBoxFields";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";

import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../reduxtuto/counter/CounterSlice";
import { store } from "../../reduxtuto/store";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../../buttons/IconRow";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import GenericTabs from "../../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../../searchbox/CounterSearchGrid";
import InLineOrderDetailsFields from "../../orders/InLineOrderDetailsFields";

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
  }
  if (data.rejected) {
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
  }

    if (!data.rejected && !data.confirmed) {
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
          "DataGrid.xlsx"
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

function EQPortfolioTakeonListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [basicDetails, setBasicDetails] = useState([]);
  const [selectedOtherAssetType, setSelectedOtherAssetType] = useState(null);
  const [otherAssetTypeRawData, setOtherAssetTypeRawData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isRequiresScripChecked, setIsRequiresScripChecked] = useState(true);

    const [lastSelectedRowId, setLastSelectedRowId] = useState(null);

  const accountDetails = useSelector((state) => state.counterpartyAcc);
  const accountData = accountDetails.data;

     console.log("🔄 NNN Fetching Equities TakeOn List Data...",accountData);

  const handleInput = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const [setDates] = useState({
    dateAcquired: null,
  });
  const handleDateChange = (field) => (date) => {
    setDates((prev) => ({ ...prev, [field]: date }));
  };

  const [formData, setFormData] = useState({
    clientNo: "",
    name: "",
  });

  const handleOpenModal = async () => {
    try {
      const orderListPayload = {
        accountID: accountData.id,
        counterID: 0,
        valueDate: new Date().toISOString(),
      };

      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQACCOUNT_DETAILS),
        orderListPayload
      );

      if (response.data && response.data.data) {
        setBasicDetails(response.data);
        console.log("this is the basic details", basicDetails);
      } else {
        console.warn("No data found in response");
      }
    } catch (error) {
      console.error("❌ Error fetching order list:", error);
    }

    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
  };
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    if (isSearchActive) setIsSearchActive(false);
  };

  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // ✅ Loading from server
  const [isFiltering, setIsFiltering] = useState(false); // ✅ Filtering locally
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server

  const dataGridRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    console.log("🔄 Selection changed event triggered");
    
    if (!e.currentSelectedRowKeys || e.currentSelectedRowKeys.length === 0) {
      console.warn("⚠️ No row selected");
      setSelectedEmployee(null);
      setSelectedRow(null);
      return;
    }

    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      // Update both selectedEmployee AND selectedRow to keep them in sync
      setSelectedEmployee(employee);
      setSelectedRow(employee);
      setLastSelectedRowId(employee.id);
      setgridRowClicked(false);
      console.log("✅ Row selected:", employee);
      console.log("📍 Selected Row ID:", employee.id);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    }).fail(() => {
      console.error("❌ Error retrieving selected row");
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);

  // Fetch OtherAssetType Params
  useEffect(() => {
    const fetchOtherAssetTypes = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          "https://localhost:44356/api/ParamsCounter",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        console.log("📥 API Response Data:", data);

        // Handle both array and wrapped response formats
        let assetTypeArray = Array.isArray(data) ? data : data?.data || [];

        setOtherAssetTypeRawData(assetTypeArray);
        console.log("✅ Parsed OtherAssetType Array:", assetTypeArray);
      } catch (err) {
        setError(err.message || "Unknown error occurred");
        console.error("❌ Error fetching OtherAssetType data:", err);
        setOtherAssetTypeRawData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOtherAssetTypes();
  }, []);

  // Formating options for dropdown using useMemo
  const otherAssetTypeOptions = useMemo(() => {

    if (
      !Array.isArray(otherAssetTypeRawData) ||
      otherAssetTypeRawData.length === 0
    ) {
      console.log("⚠️ No data available for dropdown");
      return [];
    }

    const formatted = otherAssetTypeRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("✅ Formatted OtherAssetType Options:", formatted);
    return formatted;
  }, [otherAssetTypeRawData]);

  //  dropdown selection 
  const handleOtherAssetTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedOtherAssetType(numericValue);
    console.log("🎯 Selected Other Asset Type ID:", numericValue);
  };

  // Helper function to format currency
  const formatCurrency = (value) => {
    if (!value && value !== 0) return "0.00";
    return Number(value).toFixed(2);
  };
  // Function to refetch grid data
  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
      try {
        const equitiesTakeOnPayload = {
          accountID: accountData.id,
        };

        console.log(
          "📋 EQ TakeOn Grid LIST PAYLOAD:",
          JSON.stringify(equitiesTakeOnPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES_PORTFOLIO.EQUptakeDeals),
          equitiesTakeOnPayload
        );

        console.log("✅ Master AI ???????:", response.data);
        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅Equities TakeOn Form List Data:", response.data.data);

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
          console.warn("No data found in response");
          setRawData([]);
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ Error fetching order list:", error);
        setRawData([]);
        setApiData([]);
      } finally {
        setIsLoading(false);
      }
  }, [lastSelectedRowId]);
  
  // Callback to receive calculation data from GenericTabs

  const handleNewTakeOn = useCallback((rowData) => {
   // console.log("✅ New Take On clicked for:", rowData);
   // alert(`Creating new take on for ${rowData.counterpartyName}`);
  }, []);

  const handleConfirm = useCallback(async(rowData) => {
   // console.log("✅Confirm clicked for:", rowData);
              try {
    const payload = {
      shareDealID:rowData.id,
      newConfirmedStatus: true,
      currentConfirmedStatus: false
    };

    const response = await fetch(getApiUrl(API_CONFIG.EQUITIES.SHARE_DEAL_CONFIRMATION), {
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
    
    if (result.status === "Ok") {
      console.log("✅ Transaction confirmed successfully:", result.message);
     // alert(`Transaction ${rowData.orderNo || rowData.transactionID} confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
   // console.error("❌ Error confirming transaction:", error);
   // alert(`Error confirming transaction: ${error.message}`);
  }
  }, [refetchGridData]);

  const handleUnConfirm = useCallback(async(rowData) => {
    console.log("✅Un-Confirm clicked for:", rowData);
          try {
    const payload = {
      shareDealID:rowData.id,
      newConfirmedStatus: false,
      currentConfirmedStatus: true
    };

    const response = await fetch(getApiUrl(API_CONFIG.EQUITIES.SHARE_DEAL_CONFIRMATION), {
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
    
    if (result.status === "Ok") {
      //console.log("✅ Transaction confirmed successfully:", result.message);
     // alert(`Transaction ${rowData.orderNo || rowData.transactionID} confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
   // console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
  }, [refetchGridData]);

  const handleReject = useCallback(async(rowData) => {
    console.log("✅Reject clicked for:", rowData);
      try {
    const payload = {
      shareDealID:rowData.id,
      newRejectedStatus: true,
      currentRejectedStatus: false
    };

    const response = await fetch(getApiUrl(API_CONFIG.EQUITIES.SHARE_DEAL_REJECTION), {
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
    
    if (result.status === "Ok") {
    //  console.log("✅ Transaction confirmed successfully:", result.message);
     // alert(`Transaction ${rowData.orderNo || rowData.transactionID} confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
   // console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
  }, [refetchGridData]);

  const handleUnReject = useCallback(async(rowData) => {
    console.log("✅Un-Reject clicked for:", rowData);
          try {
    const payload = {
      shareDealID:rowData.id,
      newRejectedStatus: false,
      currentRejectedStatus: true
    };

    const response = await fetch(getApiUrl(API_CONFIG.EQUITIES.SHARE_DEAL_REJECTION), {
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
    
    if (result.status === "Ok") {
    //  console.log("✅ Transaction confirmed successfully:", result.message);
     // alert(`Transaction ${rowData.orderNo || rowData.transactionID} confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
   // console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
  }, []);

  const handleExistingSecurity = useCallback((rowData) => {
    console.log("✅ Existing Security clicked for:", rowData);
    alert(`Going to existing security for ${rowData.counterpartyName}`);
  }, []);

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
  }, []);

  const doEditSelected = useCallback(() => {
    if (selectedRow) {
      console.log("Editing:", selectedRow);
      // TODO: Implement edit logic
      return;
    }
    if (selectedEmployee) {
      console.log("Editing:", selectedEmployee);
      // TODO: Implement edit logic
      return;
    }
    alert("Please select a row before clicking Edit.");
  }, [selectedRow, selectedEmployee]);

  const onRowClick = useCallback((e) => {
    if (e.event && e.event.button === 2) {
      e.event.preventDefault();
      if (e.data) {
        console.log("✅ Right-click detected on row:", e.data);
        setSelectedRow(e.data);
        const gridInstance = dataGridRef.current?.instance;
        if (gridInstance) {
          gridInstance.selectRowsByIndexes([e.rowIndex]);
        }
        const contextMenuInstance = contextMenuRef.current?.instance;
        if (contextMenuInstance) {
          console.log(
            "📍 Showing context menu at:",
            e.event.pageX,
            e.event.pageY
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
  }, []);

  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];

      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;

e.items.push(
  {
    text: "New Take On",
    onClick: () => handleNewTakeOn(e.row.data),
    icon: "file",
  },
  {
    text: "Confirm",
    onClick: () => handleConfirm(e.row.data),
    icon: "check",
    disabled: e.row.data.confirmed || e.row.data.rejected,
  },
  {
    text: "Un-Confirm",
    onClick: () => handleUnConfirm(e.row.data),
    disabled: !e.row.data.confirmed,
  },
  {
    text: "Reject",
    onClick: () => handleReject(e.row.data),
    disabled: e.row.data.rejected || e.row.data.confirmed,
  },
  {
    text: "Un-Reject",
    onClick: () => handleUnReject(e.row.data),
    disabled: !e.row.data.rejected,
  },
  {
    text: "Export to Excel",
    icon: "export",
    onClick: () => handleExportToExcel(e.row.data),
  }
);


        setSelectedRow(e.row.data);
      }
    },
    [
      handleNewTakeOn,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExistingSecurity,
      handleExportToExcel,
    ]
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Order":
            handleNewTakeOn(selectedRow);
            break;
          case "Confirm":
            handleConfirm(selectedRow);
            break;
          case "Un Confirm Order":
            handleUnConfirm(selectedRow);
            break;
          case "Reject Order":
            handleReject(selectedRow);
            break;
          case "Un Reject Order":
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
      handleNewTakeOn,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExistingSecurity,

      handleExportToExcel,
    ]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      // Guard: Don't fetch if accountData is not available
      console.log("🔄 Checking accountData for EQ TakeOn List fetch...", accountData);
      if (!accountData?.id) {
        console.warn("⚠️ AccountData not available yet, skipping fetch");
        setRawData([]);
        setApiData([]);
        return;
      }

      console.log("🔄 Fetching Equities TakeOn List Data...", accountData);
      setIsLoading(true);
      try {
        const equitiesTakeOnPayload = {
          accountID: accountData.id,
        };

        console.log(
          "📋 EQ TakeOn Grid LIST PAYLOAD:",
          JSON.stringify(equitiesTakeOnPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES_PORTFOLIO.EQUptakeDeals),
          equitiesTakeOnPayload
        );

        console.log("✅ Master AI ???????:", response.data);
        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅Equities TakeOn Form List Data:", response.data.data);
        } else {
          console.warn("No data found in response");
          setRawData([]);
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ Error fetching order list:", error);
        setRawData([]);
        setApiData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [accountData?.id]);



  const contextMenuRef = useRef(null);

  // Add this after your useEffect to test
  useEffect(() => {
    console.log("🔄 otherAssetTypeOptions updated:", otherAssetTypeOptions);
    console.log("🔄 selectedOtherAssetType:", selectedOtherAssetType);
  }, [otherAssetTypeOptions, selectedOtherAssetType]);

  return (
    <div className="App" style={{ position: "relative" }}>
      {/* ✅ Loading Panel - for initial data fetch */}
      <LoadPanel
        visible={isLoading}
        message="Loading ..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.5)"
      />

      {/* ✅ Filtering Panel - for client-side filtering */}
      <LoadPanel
        visible={isFiltering}
        message="Applying filters..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(33,150,243,0.2)"
        height={80}
      />

      <DataGrid
        ref={dataGridRef}
        id="dataGridCounterSearch"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onSelectionChanged={selectEmployee}
        onRowClick={onRowClick}
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 200px)" // Grid Fixed Height
      >
        <ColumnChooser enabled={true} mode="select" />
        <Column
          dataField="confirmed"
          caption="Status"
          width={40}
          allowHiding={true}
          visible={true}
          cellRender={StatusCell}
          allowSorting={false}
        ></Column>

        <Column
          dataField="id"
          caption="ID"
          width={80}
          allowHiding={true}
          visible={true}
          alignment="center"
        />

        <Column
          dataField="batchID"
          caption="Batch ID"
          width={80}
          allowHiding={true}
          visible={false}
          alignment="center"
        />

        <Column
          dataField="accountID"
          caption="Account ID"
          width={90}
          allowHiding={true}
          visible={false}
          alignment="center"
        />

        <Column
          dataField="accountNo"
          caption="Account No"
          width={120}
          allowHiding={true}
          visible={true}
        />

        <Column
          dataField="shareDealType"
          caption="Deal Type"
          width={100}
          allowHiding={true}
          visible={true}
          cellRender={({ data }) => {
            const dealTypes = { 1: "Type 1", 2: "Type 2" };
            return dealTypes[data.shareDealType] || data.shareDealType;
          }}
        />

        <Column
          dataField="userID"
          caption="User ID"
          width={80}
          allowHiding={true}
          visible={false}
          alignment="center"
        />

        <Column
          dataField="valueDate"
          caption="Value Date"
          width={140}
          allowHiding={true}
          visible={true}
          dataType="datetime"
          format="shortDateShortTime"
        />

        <Column
          dataField="counterID"
          caption="Counter ID"
          width={90}
          allowHiding={true}
          visible={false}
          alignment="center"
        />

        <Column
          dataField="counterName"
          caption="Counter Name"
          width={200}
          allowHiding={true}
          visible={true}
        />

        <Column
          dataField="price"
          caption="Price"
          width={100}
          allowHiding={true}
          visible={true}
          format={{ type: "fixedPoint", precision: 8 }}
          alignment="right"
        />

        <Column
          dataField="rejected"
          caption="Rejected"
          width={80}
          allowHiding={true}
          visible={true}
          alignment="center"
          cellRender={({ data }) => (data.rejected ? "✓ Yes" : "✗ No")}
        />

        <Column
          dataField="rejectionReason"
          caption="Rejection Reason"
          width={200}
          allowHiding={true}
          visible={false}
        />

        <Column
          dataField="quantityRemaining"
          caption="Qty Remaining"
          width={110}
          allowHiding={true}
          visible={true}
          format={{ type: "fixedPoint", precision: 0 }}
          alignment="right"
        />

        <Column
          dataField="creationDate"
          caption="Creation Date"
          width={140}
          allowHiding={true}
          visible={true}
          dataType="datetime"
          format="shortDateShortTime"
        />

        <Column
          dataField="userName"
          caption="User Name"
          width={120}
          allowHiding={true}
          visible={true}
        />

        <Column
          dataField="dealTotal"
          caption="Deal Total"
          width={120}
          allowHiding={true}
          visible={true}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="tax"
          caption="Tax"
          width={90}
          allowHiding={true}
          visible={false}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="brokersFees"
          caption="Brokers Fees"
          width={110}
          allowHiding={true}
          visible={false}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="totalCost"
          caption="Total Cost"
          width={120}
          allowHiding={true}
          visible={true}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="vat"
          caption="VAT"
          width={90}
          allowHiding={true}
          visible={false}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="commission"
          caption="Commission"
          width={110}
          allowHiding={true}
          visible={false}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="capitalGains"
          caption="Capital Gains"
          width={120}
          allowHiding={true}
          visible={false}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="capitalGainsTax"
          caption="CGT"
          width={90}
          allowHiding={true}
          visible={false}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="transactionCharge"
          caption="Txn Charge"
          width={110}
          allowHiding={true}
          visible={false}
          format={{ type: "fixedPoint", precision: 2 }}
          alignment="right"
        />

        <Column
          dataField="counterparty"
          caption="Counterparty"
          width={150}
          allowHiding={true}
          visible={true}
        />

        <Column
          dataField="status"
          caption="Status"
          width={90}
          allowHiding={true}
          visible={true}
          alignment="center"
          cellRender={({ data }) => {
            const statuses = { 1: "Pending", 2: "Completed", 3: "Rejected" };
            return statuses[data.status] || data.status;
          }}
        />

        <Column
          dataField="splitConsolidationID"
          caption="Split/Cons ID"
          width={110}
          allowHiding={true}
          visible={false}
          alignment="center"
        />

        <Column
          dataField="unscriped"
          caption="Unscriped"
          width={100}
          allowHiding={true}
          visible={true}
          format={{ type: "fixedPoint", precision: 0 }}
          alignment="right"
        />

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
              onClick={() => console.log("Refresh clicked")}
            />
          </Item>
          <Item location="before">
            <Button
              className="add-button"
              icon="file"
              hint="New"
              onClick={() => handleOpenModal()}
            />
          </Item>

          <Item location="before">
            <Button
              className="check-button"
              icon="check"
              hint="CONFIRM"
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
              disabled={selectedRow?.confirmed && !selectedRow?.rejected}
            />
          </Item>
          <Item location="before">
            <Button
              className="revert-button"
              icon="revert"
              hint="Reject"
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
              disabled={ selectedRow?.rejected}
            />
          </Item>

          <Item name="addRowButton" showText="always" location="before" />
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>

      <ContextMenu
        ref={contextMenuRef}
        target="#dataGridCounterSearch"
        showEvent="none"
        hideOnOutsideClick={true}
        onItemClick={onContextMenuItemClick}
      />

      {/* Premium Enterprise Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> Equities Take On
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div className="card-divider2">Basic Details</div>
          {/* Account Summary Grid */}
          <div className="details-grid">
            <OrderDetailsTexts2
              name="Client"
              value={basicDetails?.data?.[0]?.name || "—"}
            />

            <OrderDetailsTexts2
              name="Account No."
              value={basicDetails?.data?.[0].accountNo || "—"}
            />

            <OrderDetailsTexts2
              name="Available Balance."
              value={basicDetails?.data?.[0]?.availableBalance || "-"}
            />

            <OrderDetailsTexts2
              name="Actual Credit Limit"
              value={basicDetails?.data?.[0]?.actualCredit || "-"}
            />
            <div className="card-divider2">Counter Details</div>

            <div className="">
              <InLineOrderDetailsDropdown
                name="Type"
                value={selectedOtherAssetType}
                options={otherAssetTypeOptions}
                onSelect={handleOtherAssetTypeSelect}
              />
            </div>

            <div className="inline-row">
              <InLineOrderDetailsFields
                // Using phoneNo as mobile no. since a dedicated field for mobile is not in JSON
                name="Name"
                value={formData.name}
                placeholder=""
                onInput={handleInput}
              />

              <InLineDatePickerFields
                name="Date Acquired"
                value={formData.dateAquired}
                onDateChange={handleDateChange("dateAquired")}
                placeholder=""
              />
            </div>

            <div className="inline-row">
              <InLineOrderDetailsFields
                // Using phoneNo as mobile no. since a dedicated field for mobile is not in JSON
                name="Book Value"
                value={formData.bookValue}
                placeholder=""
                onInput={handleInput}
              />

              <InLineOrderDetailsFields
                // Using phoneNo as mobile no. since a dedicated field for mobile is not in JSON
                name="Details"
                value={formData.details}
                placeholder=""
                onInput={handleInput}
              />
            </div>

           <div className="inline-row ml-15">
               <CheckBoxFields
              name="Requires Scrip"
              checked={isRequiresScripChecked}
              onCheckedChange={setIsRequiresScripChecked} // Pass the setter
            />
            </div> 
         
          </div>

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
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EQPortfolioTakeonListGrid;
