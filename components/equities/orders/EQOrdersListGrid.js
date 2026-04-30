import React, { useCallback, useEffect, useState, useRef,useMemo  } from "react";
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

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./EQOrdersListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../reduxtuto/counter/CounterSlice";
import { store } from "../../reduxtuto/store";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../../buttons/IconRow";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import InLineDatePickerFields  from "../../orders/InLineDatePickerFields";
import InLineOrderDetailsDropdown  from "../../orders/InLineOrderDetailsDropdown";
import GenericTabs from "../../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../../searchbox/CounterSearchGrid";
import CheckBoxFields  from "../../orders/CheckBoxFields";
import { da } from "zod/v4/locales";

function SelectedEmployee(props) {
  if (props.employee) {
    return (
      <p id="selected-employee"></p>
    );
  }
  return null;
}

function DetailSection(props) {
  const order = props.data.data;
  return (
     <div>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong> {order.brokerName}</strong>
          </p>
            <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>{order.orderTypeName} </strong> <strong>(</strong> No.  {order.id} <strong>)</strong>
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Dated:</strong> {order.valueDate}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Created:</strong> {order.creationDate}
          </p>
        </div>
  );
}

function StatusCell(props) {
  const data = props.data;

  if (
    data.confirmed &&
    !data.matured &&
    !data.maturitySettled &&
    !data.maturitySettlementConfirmed
  ) {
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

  if (!data.rejected) {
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

function EQOrdersListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

  const handleOpenModal = () => setIsModalOpen(true);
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
  const [isFiltering, setIsFiltering] = useState(false);
    const [isFilterChecked, setIsFilterChecked] = useState(false);
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server
  const [custodialGroupRawData, setCustodialGroupRawData] = useState([]);
  const [selectedCustodialGroup, setSelectedCustodialGroup] = useState(null);
  const [selectedBrokers, setSelectedBrokers] = useState(null);
   const [fromDate, setFromDate] = useState(null);
  const dataGridRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      console.log("Selected order:", employee);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);

 //===================External Order Type Drop Down======================

  const [selectedExternalOrderType, setSelectedExternalOrderType] =
    useState(null);
  const clientParamsState = useSelector((state) => state.clientparams);
  const externalOrderTypeRawData =
    clientParamsState?.data?.ExternalOrderType || [];

  // Format dropdown options
  const externalOrderTypeOptions = React.useMemo(() => {
    console.log(
      "Mapping ExternalOrderType Dropdown:",
      externalOrderTypeRawData
    );
    const formatted = externalOrderTypeRawData.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    console.log("✅ Formatted ExternalOrderType Options:", formatted);
    return formatted;
  }, [externalOrderTypeRawData]);

  //  dropdown selection
  const handleExternalOrderTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedExternalOrderType(numericValue);
    console.log("🎯 Selected External Order Type ID:", numericValue);
  };
  //===================External Order Type Drop Down======================


   //===================Currency Drop Down Begins======================

  const [selectedCurrency, setSelectedCurrency] =
    useState(null);
  const currencyRawData =
    clientParamsState?.data?.Currency || [];

  // Format dropdown options
  const currencyOptions = React.useMemo(() => {
    console.log(
      "Mapping Currency Dropdown:",
      currencyRawData
    );
    const formatted = currencyRawData.map((item) => ({
      label: item.reason,
      value: item.id,
    }));
    console.log("✅ Formatted Currency Options:", formatted);
    return formatted;
  }, [currencyRawData]);

  //  dropdown selection
  const handleCurrencySelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCurrency(numericValue);
    console.log("🎯 Selected Currency ID:", numericValue);
  };
  //===================Currency  Drop Down Ends======================

      //===================Custodial Group Drop Down======================
  // Fetch OtherAssetType Params
  useEffect(() => {
    const fetchCustodialGroups = async () => {
      try {
        // setLoading(true);
        //setError(null);

        const response = await fetch(
          getApiUrl(API_CONFIG.EQUITIES.EQCUSTODIAL_GROUP),
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        console.log("===================");
        console.log(response.body);
        if (!response.ok) {
          throw new Error(
            `Failed to fetch: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        console.log("📥 API Response Data:", data);

        // Handle both array and wrapped response formats
        let assetTypeArray = Array.isArray(data) ? data : data?.data || [];

        setCustodialGroupRawData(assetTypeArray);
        console.log("✅ Parsed CustodialGroup Array:", assetTypeArray);
      } catch (err) {
        setError(err.message || "Unknown error occurred");
        console.error("❌ Error fetching CustodialGroup data:", err);
        setCustodialGroupRawData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCustodialGroups();
  }, []);

  // Formating options for dropdown using useMemo
  const custodialGroupOptions = useMemo(() => {
    if (
      !Array.isArray(custodialGroupRawData) ||
      custodialGroupRawData.length === 0
    ) {
      console.log("⚠️ No data available for dropdown");
      return [];
    }

    const formatted = custodialGroupRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("✅ Formatted CustodialGroup Options:", formatted);
    return formatted;
  }, [custodialGroupRawData]);

  //  dropdown selection
  const handleCustodialGroupSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCustodialGroup(numericValue);
    console.log("🎯 Selected Custodial Group ID:", numericValue);
  };
  
  //===================Custodial Group Drop Down ENDS!======================


        //===================Brokers Drop Down======================
      const [brokersRawData, setBrokersRawData] = useState([]);
  // Fetch Brokers Params
  useEffect(() => {
    const fetchBrokers = async () => {
      try {
        // setLoading(true);
        //setError(null);

        const response = await fetch(
          getApiUrl(API_CONFIG.EQUITIES.STOCK_BROKERS),
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        console.log("===================");
        console.log(response.body);
        if (!response.ok) {
          throw new Error(
            `Failed to fetch: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        console.log("📥 API Response Data:", data);

        // Handle both array and wrapped response formats
        let assetTypeArray = Array.isArray(data) ? data : data?.data || [];

        setBrokersRawData(assetTypeArray);
        console.log("✅ Parsed Brokers Array:", assetTypeArray);
      } catch (err) {
        setError(err.message || "Unknown error occurred");
        console.error("❌ Error fetching Brokers data:", err);
        setBrokersRawData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBrokers();
  }, []);

const handleSave = async () => {
  try {
    // Validate required fields
    if (!selectedExternalOrderType) {
      alert("Please select an Order Type");
      return;
    }

    if (!selectedCustodialGroup) {
      alert("Please select a Custodial Group");
      return;
    }

    if (!selectedCurrency) {
      alert("Please select a Currency");
      return;
    }

    if (!selectedBrokers) {
      alert("Please select a Broker");
      return;
    }

    /*if (!fromDate) {
      alert("Please select a Value Date");
      return;
    }*/

    // Prepare the payload according to the API specification
    const payload = {
      id: 0,
      orderType: selectedExternalOrderType || 0,
      utaid: 0,
      brokerID: selectedBrokers || 0,
      accountID:55715, // You might want to get this from accountData or props
      valueDate: fromDate ? new Date(fromDate).toISOString() : new Date().toISOString(),
      orderStatus: 0,
      custodialGroup: selectedCustodialGroup || 0,
      placed: false,
      closed: false,
      internalOrderID: 0,
      confirmed: false,
      confirmedQuantity: 0,
      confirmedPrice: 0,
      update: false,
      currencyID: selectedCurrency || 0
    };

    // Debug logging

    console.log("📤 Sending order payload:", JSON.stringify(payload));

    // Send the POST request
    const response = await axios.post(
      getApiUrl(API_CONFIG.EQUITIES.EQORDER_CREATE),
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data && response.data.status === "Ok") {
      console.log("✅ Order created successfully:", response.data);
      alert("Order saved successfully!");
      
      // Close the modal and reset form
      handleCloseModal();
      
      // Reset form state
      setSelectedExternalOrderType(null);
      setSelectedCustodialGroup(null);
      setSelectedCurrency(null);
      setSelectedBrokers(null);
      setFromDate(null);
      
      // Refresh the data grid if needed
      // You might want to add a data refresh function here
      // fetchData(); 
    } else {
      console.error("❌ Error creating order:", response.data);
      alert(`Failed to save order: ${response.data.message || "Unknown error"}`);
    }
  } catch (error) {
    console.error("❌ Error creating order:", error);
    alert(`Error: ${error.response?.data?.message || error.message || "Failed to save order"}`);
  }
};

  // Formating options for dropdown using useMemo
  const brokersOptions = useMemo(() => {
    if (
      !Array.isArray(brokersRawData) ||
      brokersRawData.length === 0
    ) {
      console.log("⚠️ No data available for dropdown");
      return [];
    }

    const formatted = brokersRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("✅ Formatted Brokers Options:", formatted);
    return formatted;
  }, [brokersRawData]);

  //  dropdown selection
  const handleBrokersSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedBrokers(numericValue);
    console.log("🎯 Selected Brokers ID:", numericValue);
  };
  
  //===================Brokers Drop Down ENDS!======================

  // Helper function to format currency
  const formatCurrency = (value) => {
    if (!value && value !== 0) return "0.00";
    return Number(value).toFixed(2);
  };

  // Callback to receive calculation data from GenericTabs
  const handleInterestMaturityChange = (data) => {
    console.log("📥 Received calculation data in OrderListGrid:", data);
    setCalculationData(data);
  };

  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

  const handleGoToPlacement = useCallback((rowData) => {
    console.log("✅ Go To Placement clicked for:", rowData);
    alert(`Going to placement for ${rowData.counterpartyName}`);
  }, []);

  const handleConfirm = useCallback((rowData) => {
    console.log("✅ Confirm clicked for:", rowData);
    alert(`Confirming order ${rowData.orderNo}`);
  }, []);

  const handleUnConfirm = useCallback((rowData) => {
    console.log("✅ Un Confirm Order clicked for:", rowData);
    alert(`Un-confirming order ${rowData.orderNo}`);
  }, []);

  const handleReject = useCallback((rowData) => {
    console.log("✅ Reject clicked for:", rowData);
    alert(`Rejecting order ${rowData.orderNo}`);
  }, []);

  const handleUnReject = useCallback((rowData) => {
    console.log("✅ Un Reject Order clicked for:", rowData);
    alert(`Un-rejecting order ${rowData.orderNo}`);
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
    // Handle any row click (including MasterDetail expand button)
    if (e.data) {
      console.log("✅ Row clicked:", e.data);
      setSelectedRow(e.data);
      setSelectedEmployee(e.data);
      
      // Call the parent callback to update selectedOrder in EQOrders
      if (props.onSelectOrder) {
        props.onSelectOrder(e.data);
        console.log("📤 Pushed selectedOrder to parent:", e.data);
      }
      
      const gridInstance = dataGridRef.current?.instance;
      if (gridInstance) {
        gridInstance.selectRowsByIndexes([e.rowIndex]);
      }
    }

    // Handle right-click for context menu
    if (e.event && e.event.button === 2) {
      e.event.preventDefault();
      if (e.data) {
        console.log("📍 Right-click detected on row:", e.data);
        // Update selected row for context menu
        setSelectedRow(e.data);
        setSelectedEmployee(e.data);
        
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
  }, [props.onSelectOrder]);

  const workdateState = useSelector((state) => state.workdateparams)
  const workdate = workdateState?.workdate || " "
const onContextMenuPreparing = useCallback(
  (e) => {
    if (!e.items) e.items = [];

    // Handle both regular data rows and MasterDetail rows
    if (e.row && (e.row.rowType === "data" || e.row.rowType === "detail")) {
      const data = e.row.data;
      const isConfirmed = data.confirmed === true;
      const isRejected = data.rejected === true;
      const isSettled = data.settled === true;
      const isSettlementConfirmed = data.settlementConfirmed === true;
      const isMatured = data.matured === true;
      const isMaturitySettled = data.maturitySettled === true;
      const isMaturitySettlementConfirmed = data.maturitySettlementConfirmed === true;

      e.items.push(
        {
          text: "Confirm Placement",
          icon: "plus",
          disabled:!(!(isConfirmed || isRejected)),
        },
        {
          text: "Settle Placement",
          icon: "forward",
          disabled: !(isConfirmed && !isSettled) , //revised
        },
        {
          text: "Confirm Placement Settlement",
          disabled: !(data.settled && !data.settlementConfirmed), //revised
        },
        {
          text: "Mature Placement",
          icon: "undo",
          disabled: !(data.confirmed && data.settled && data.settlementConfirmed && !data.matured) ,//revised && (data.maturitydate<=workdate),
        },
        {
          text: "Settle Placement Maturity",
          icon: "close",
          disabled: !(data.matured && !data.maturitySettled), //revised
        },
        {
          text: "Rollover Placement",
          disabled: !(!isMatured || isRejected), 
        },
        {
          text: "Confirm Maturity Settlement",
          disabled: !((data.confirmed && data.settled && data.matured && data.maturitySettled && !isMaturitySettlementConfirmed)) , //Revised
        },
        {
          text: "Un-confirm Maturity Settlement",
         disabled: !((data.settled && data.matured && data.maturitySettled && isMaturitySettlementConfirmed)) , //Revised
        },
        {
          text: "Un-settle Placement Maturity",
          disabled: !(data.maturitySettled && !data.maturitySettlementConfirmed), //revised
        },
        {
          text: "Un-mature Placement",
          disabled: !(data.matured && !data.maturitySettled), //revised
        },
        {
          text: "Un-confirm Placement Settlement",
          disabled: !(data.confirmed && data.settled && data.settlementConfirmed && !data.matured), //revised
        },
        {
          text: "Un-settle Placement",
          disabled: !(data.settled && !data.settlementConfirmed), //revised
        },
        {
          text: "Un-confirm Placement",
          disabled: !(data.confirmed && !data.settled), //revised
        },
        {
          text: "Reject",
          disabled:!(!(data.confirmed || data.rejected)) ,//revised
        },
        {
          text: "Un-reject Placement",
          disabled: !(data.rejected && !data.terminated), //revised
        },
        {
          text: "Terminate Placement",
          disabled: !(!(data.rejected || data.matured)), //revised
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
      handleNewOrder,
      handleGoToPlacement,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExportToExcel,
  ]
);


  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Order":
            handleNewOrder(selectedRow);
            break;
          case "Go To Placement":
            handleGoToPlacement(selectedRow);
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
      handleNewOrder,
      handleGoToPlacement,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExportToExcel,
    ]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          filter: props.filters.showFilters,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES.EQORDERS_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅ Order List Data:", response.data.data);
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
  }, [props.filters.showFilters]);

  // ✅ Filter effect - shows filtering indicator
  useEffect(() => {
    if (rawData.length === 0) return;

    const applyFilters = () => {
      // ✅ Only show filtering indicator if filters are actually being applied
      const hasActiveFilters =
        props.filters &&
        (props.filters.showConfirmed ||
          props.filters.showRejected ||
          props.filters.showRejectedAllocation ||
          props.filters.showMatured ||
          props.filters.showMaturedAllocation ||
          props.filters.showTerminated ||
          props.filters.fromDate ||
          props.filters.toDate);

      if (hasActiveFilters) {
        setIsFiltering(true);
      }

      setTimeout(
        () => {
          let filteredData = rawData;

          if (hasActiveFilters) {
            filteredData = rawData.filter((order) => {
              let passesFilter = false;

              const hasStatusFilter =
                props.filters.showConfirmed ||
                props.filters.showRejected ||
                props.filters.showMatured ||
                props.filters.showMaturedAllocation ||
                props.filters.showRejectedAllocation ||
                props.filters.showTerminated;

              if (hasStatusFilter) {
                if (props.filters.showConfirmed && order.confirmed === true) {
                  passesFilter = true;
                }
                if (props.filters.showRejected && order.rejected === true) {
                  passesFilter = true;
                }
                if (props.filters.showMatured && order.matured === true) {
                  passesFilter = true;
                }
                if (props.filters.showTerminated && order.terminated === true) {
                  passesFilter = true;
                }
              } else {
                passesFilter = true;
              }

              if (
                passesFilter &&
                (props.filters.fromDate || props.filters.toDate)
              ) {
                const orderDate = new Date(order.creationDate);

                if (props.filters.fromDate) {
                  const fromDate = new Date(props.filters.fromDate);
                  fromDate.setHours(0, 0, 0, 0);
                  if (orderDate < fromDate) {
                    passesFilter = false;
                  }
                }

                if (props.filters.toDate && passesFilter) {
                  const toDate = new Date(props.filters.toDate);
                  toDate.setHours(23, 59, 59, 999);
                  if (orderDate > toDate) {
                    passesFilter = false;
                  }
                }
              }

              return passesFilter;
            });
          }

          setApiData(filteredData);
          console.log("✅ Filtered Data:", filteredData.length, "records");
          setIsFiltering(false);
        },
        hasActiveFilters ? 100 : 0
      ); // ✅ No delay if no filters
    };

    applyFilters();
  }, [props.filters, rawData]);

  const contextMenuRef = useRef(null);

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
  
  {/* Status column with custom render */}
  <Column
    dataField="confirmed"
    caption="Status"
    width={80}
    allowHiding={true}
    visible={true}
    cellRender={StatusCell}
    allowSorting={false}
  />

  {/* ID columns */}
  <Column dataField="id" caption="No." width={80} allowHiding={true} visible={true}>
    <RequiredRule />
  </Column>
 
  {/* Summary field - might contain formatted text */}
  <Column dataField="valueDate" caption="Value Date" width={90} allowHiding={true} visible={true}>
    <RequiredRule />
  </Column>
  
  <MasterDetail
    enabled={true}
    component={DetailSection}
    defaultExpandedRows={[]}
    autoExpandAll={true}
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

      <SelectedEmployee employee={selectedEmployee} />

      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> New  Order Detailsx
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
      

            <div className="inline-row mt-3">
            <InLineOrderDetailsDropdown
              name="Custodial Group"
              value={selectedCustodialGroup || ""}
              options={custodialGroupOptions}
              onSelect={handleCustodialGroupSelect}
            />

              <InLineOrderDetailsDropdown
              name="Order Type"
              value={selectedExternalOrderType || ""}
              options={externalOrderTypeOptions}
              onSelect={handleExternalOrderTypeSelect}
            />
          </div>

               <div className="inline-row mt-3">
            <InLineOrderDetailsDropdown
              name="Currency"
              value={selectedCurrency || ""}
              options={currencyOptions}
              onSelect={handleCurrencySelect}
            />

                 <InLineDatePickerFields
              name="Value Date"
              value1={fromDate}
              onChange1={setFromDate}
            />

          </div>

             <div className="inline-row mt-3">
            <InLineOrderDetailsDropdown
              name="Brokers"
              value={selectedBrokers || ""}
              options={brokersOptions}
              onSelect={handleBrokersSelect}
            />

            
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
               onClick={handleSave}
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EQOrdersListGrid;
