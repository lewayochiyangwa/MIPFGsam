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
import "./EQInternalOrdersListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../reduxtuto/counter/CounterSlice";
import { store } from "../../reduxtuto/store";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../../buttons/IconRow";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
 
import GenericTabs from "../../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "./AllocateBrokerSearchGrid";
import { da } from "zod/v4/locales";
import DatePickersInRow from "../../orders/DatePickersInRow";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import DatePickerFields from "../../orders/DatePickerFields";
import InLineOrderDetailsFields from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import CheckBoxFields from "../../orders/CheckBoxFields";

function SelectedEmployee(props) {
  if (props.employee) {
    return <p id="selected-employee"></p>;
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
            <strong>Instrument Type:</strong> {order.stockBrokerName}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>COUNTER:</strong> {order.counterName}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>{order.orderTypeName}:</strong> {order.fulFilledQuantity}
            (shares)
          </p>

          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>{order.placed ? "Placed" : "Unplaced"}</strong>
          </p>
        </div>
      </div>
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

  if (
    data.status == 6 &&
    data.matured &&
    data.maturitySettled &&
    data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <FaChessKing size={20} color="yellow" />
      </div>
    );
  }
  if (
    data.confirmed &&
    data.matured &&
    data.maturitySettled &&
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
        <CreditCard size={20} color="green" />
      </div>
    );
  }

  if (
    data.confirmed &&
    data.matured &&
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
        <BriefcaseBusiness size={20} color="brown" />
      </div>
    );
  }

  if (
    data.status == 7 &&
    data.confirmed &&
    !data.rejected &&
    data.matured &&
    data.maturitySettled &&
    data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <RefreshCcw size={20} color="blue" />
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

function EQInternalOrdersListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isAllocateBrokerModalOpen, setIsAllocateBrokerModalOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

    const BrokerDetails = useSelector((state) => state.counter);
  

  
    const handleOpenAllocateBrokerModal = () => setIsAllocateBrokerModalOpen(true);
      const handleAllocateBrokerCloseModal = () => {
    setIsAllocateBrokerModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
  };

  // Callback from AllocateBrokerSearchGrid when broker is selected
  const handleBrokerSelected = useCallback((employee) => {
    console.log("✅ Broker selected from search:", employee);
    setSelectedBrokerEmployee(employee);
    setSelectedBrokerName(employee.name);
  }, []);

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
  const [isLoading, setIsLoading] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);

  const [isFilterChecked, setIsFilterChecked] = useState(false);

  const [rawData, setRawData] = useState([]);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const dataGridRef = useRef(null);
  const [selectedInternalOrder, setSelectedInternalOrder] = useState(null);
  const [selectedBrokerName, setSelectedBrokerName] = useState("");
  const [selectedBrokerEmployee, setSelectedBrokerEmployee] = useState(null);

const [selectedCustodialGroup, setSelectedCustodialGroup] = useState(null);
  const [selectedOtherAssetType, setSelectedOtherAssetType] = useState(null);
  const [otherAssetTypeRawData, setOtherAssetTypeRawData] = useState([]);

    const [custodialGroupRawData, setCustodialGroupRawData] = useState([]);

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
  

    const formatted = custodialGroupRawData.map((item) => ({
      label:  item.name,
      value: item.id,
    }));
    console.log("✅ Formatted CustodialGroup Options:", formatted);
    return formatted;
  }, [custodialGroupRawData]);

  //  dropdown selection
  const handleCustodialGroupSelect = (newValue) => {
    setSelectedCustodialGroup(newValue);
    console.log("🎯 Selected Custodial Group ID:", newValue);
  };
  
  //===================Custodial Group Drop Down ENDS!======================

  const [formData, setFormData] = useState({
    loginName: "",
    fullName: "",
    password: "",

    userID: 0,
    update: false,
    delete: false,
  });

  const handleInput = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
       store.dispatch(incrementByAmount(employee));
      // store.dispatch(eqAllocateCounterTracker(employee));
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

  // Fetch OtherAssetType Params
  useEffect(() => {
    const fetchOtherAssetTypes = async () => {
      try {
        // setLoading(true);
        //setError(null);

        const response = await fetch(
          getApiUrl(API_CONFIG.PARAMS.PARAMS_COUNTER),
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

// Refetch grid data function
const refetchGridData = async () => {
  try {
    setIsLoading(true);
    const orderListPayload = {
      filter: props.filters.showFilters,
    };

    console.log(
      "📋 REFETCH ORDER LIST PAYLOAD:",
      JSON.stringify(orderListPayload, null, 2)
    );

    const response = await axios.post(
      getApiUrl(API_CONFIG.EQUITIES.EQINTERNAL_ORDERS_LIST),
      orderListPayload
    );

    if (response.data && response.data.data) {
      setRawData(response.data.data);
      setApiData(response.data.data);
      console.log("✅ Grid Data Refetched:", response.data.data);
    } else {
      console.warn("No data found in response");
      setRawData([]);
      setApiData([]);
    }
  } catch (error) {
    console.error("❌ Error refetching order list:", error);
    setRawData([]);
    setApiData([]);
  } finally {
    setIsLoading(false);
  }
};

const handleAllocateBrokerSave = async () => {
  try {
  

    // Prepare the payload according to the API specification
    const payload = {
      valueDate: selectedInternalOrder.orderDate ? new Date(selectedInternalOrder.orderDate).toISOString() : null,
      expiryDate: selectedInternalOrder.expiryDate ? new Date(selectedInternalOrder.expiryDate).toISOString() : null,
      custodialGroup: selectedInternalOrder.custodialGroup,
      stockBrokerID: BrokerDetails?.value?.id, // You might need to add a broker dropdown or get this from somewhere
      counterID: selectedInternalOrder.counter,
      orderType: selectedInternalOrder.orderType,
      internalOrderID:selectedInternalOrder.id, // Set to 0 for new orders
      update: true, // From your formData
      delete:false, // From your formData
      byValue:false // Using your filter checkbox as byValue
    };

 
    
    console.log("📤 Allocate Broker order payload:", JSON.stringify(payload, null, 2));

    // Send the POST request
    const response = await axios.post(
      getApiUrl(API_CONFIG.EQUITIES.EQINTERNALORDER_CREATE),
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data && response.data.status === "Ok") {
      console.log("✅ Internal order created successfully:", response.data);
    
      // Close the modal and reset form
      handleAllocateBrokerCloseModal();
      
      // Refetch the grid data
      await refetchGridData();
      
      // Find and focus on the updated row
      const gridInstance = dataGridRef.current?.instance;
      if (gridInstance && selectedInternalOrder.id) {
        const rowIndex = apiData.findIndex((row) => row.id === selectedInternalOrder.id);
        if (rowIndex !== -1) {
          gridInstance.selectRowsByIndexes([rowIndex]);
          console.log("✅ Focused on updated row ID:", selectedInternalOrder.id);
        }
      }
    } else {
      console.error("❌ Error creating internal order:", response.data);
      alert(`Failed to save internal order: ${response.data.message || "Unknown error"}`);
    }
  } catch (error) {
    console.error("❌ Error creating internal order:", error);
    alert(`Error: ${error.response?.data?.message || error.message || "Failed to save internal order"}`);
  }
};
const handleSave = async () => {
  try {
    // Validate required fields
  /*  if (!selectedExternalOrderType) {
      alert("Please select an Order Type");
      return;
    }*/

   /* if (!selectedCustodialGroup) {
      alert("Please select a Custodial Group");
      return;
    }*/

    if (!selectedOtherAssetType) {
      alert("Please select a Counter");
      return;
    }

    if (!fromDate) {
      alert("Please select a Value Date");
      return;
    }

    // Prepare the payload according to the API specification
    const payload = {
      valueDate: fromDate ? new Date(fromDate).toISOString() : new Date().toISOString(),
      expiryDate: toDate ? new Date(toDate).toISOString() : new Date().toISOString(),
      custodialGroup: selectedCustodialGroup ? Number(selectedCustodialGroup) : 0,
      stockBrokerID: 0, // You might need to add a broker dropdown or get this from somewhere
      counterID: selectedOtherAssetType || 0,
      orderType: selectedExternalOrderType || 0,
      internalOrderID: 0, // Set to 0 for new orders
      update: formData.update || false, // From your formData
      delete: formData.delete || false, // From your formData
      byValue: isFilterChecked || false // Using your filter checkbox as byValue
    };

    // Debug logging
    console.log("🔍 DEBUG - Form values:");
    console.log("  • Value Date:", fromDate);
    console.log("  • Order Type:", selectedExternalOrderType);
    console.log("  • Counter ID:", selectedOtherAssetType);
    console.log("  • Custodial Group:", selectedCustodialGroup);
    console.log("  • Update checkbox:", formData.update);
    console.log("  • Delete checkbox:", formData.delete);
    console.log("  • ByValue (Filter):", isFilterChecked);
    
    console.log("📤 Sending order payload:", JSON.stringify(payload, null, 2));

    // Send the POST request
    const response = await axios.post(
      getApiUrl(API_CONFIG.EQUITIES.EQINTERNALORDER_CREATE),
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data && response.data.status === "Ok") {
      console.log("✅ Internal order created successfully:", response.data);
      alert("Internal order saved successfully!");
      
      // Close the modal and reset form
      handleCloseModal();
      
      // Refetch the grid data
      await refetchGridData();
      
      // Focus on the newly inserted row (first row, as new items typically appear at the top)
      const gridInstance = dataGridRef.current?.instance;
      if (gridInstance) {
        // Focus on the first row (newly inserted item)
        gridInstance.selectRowsByIndexes([0]);
        console.log("✅ Focused on newly inserted row at index 0");
      }
      
      // Reset form state
      setSelectedExternalOrderType(null);
      setSelectedCustodialGroup(null);
      setSelectedOtherAssetType(null);
      setFromDate(null);
      setToDate(null);
      setIsFilterChecked(false);
      setFormData({
        loginName: "",
        fullName: "",
        password: "",
        userID: 0,
        update: false,
        delete: false,
      }); 
    } else {
      console.error("❌ Error creating internal order:", response.data);
      alert(`Failed to save internal order: ${response.data.message || "Unknown error"}`);
    }
  } catch (error) {
    console.error("❌ Error creating internal order:", error);
    alert(`Error: ${error.response?.data?.message || error.message || "Failed to save internal order"}`);
  }
};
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

  // Callback to receive calculation data from GenericTabs
  const handleInterestMaturityChange = (data) => {
    console.log("📥 Received calculation data in OrderListGrid:", data);
    setCalculationData(data);
  };

  const handleAllocateBroker = useCallback((rowData) => {
    console.log("✅ Allocate Broker clicked for:", rowData);

     const fetchInternalOrderView = async () => {
      //setIsLoading(true);
      try {
        const orderViewPayload = {
          internalOrderID: rowData.id,
        };

        console.log(
          "📋 ORDER VIEW PAYLOAD:",
          JSON.stringify(orderViewPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES.EQInternalOrderView),
          orderViewPayload
        );

        if (response.data && response.data.data) {
             setSelectedInternalOrder(rowData);
           
             store.dispatch(incrementByAmount(response.data.data));
             setSelectedBrokerName(rowData.stockBrokerName);
             console.log("✅ Selected Broker Name:", rowData.stockBrokerName);
          console.log("✅ Order List Data:", response.data.data);
          console.log("✅ ***=================***", BrokerDetails);
          console.log("✅ =========================", BrokerDetails?.value?.name);
        } else {
          console.warn("No data found in response");
          
        }
      } catch (error) {
        console.error("❌ Error fetching order list:", error);
       
      } finally {
        setIsLoading(false);
      }
    };

    fetchInternalOrderView();
 
    handleOpenAllocateBrokerModal();
  }, []);


  const handlePlace = useCallback((rowData) => {
    console.log("✅ Place clicked for:", rowData);
    alert(`Placing order ${rowData.orderNo}`);
  }, []);

  
  const handleCancelPlace = useCallback((rowData) => {
    console.log("✅ Cancel Place clicked for:", rowData);
    alert(`Cancelling placed order ${rowData.orderNo}`);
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

    const workdateState = useSelector((state) => state.workdateparams);
  const workdate = workdateState?.workdate || " ";

  const onRowClick = useCallback((e) => {

        if (e.data) {
      console.log("✅ Row clickedxxx:", e.data);
      setSelectedRow(e.data);
      setSelectedEmployee(e.data);
      
      if (props.onSelectOrder) {
        props.onSelectOrder(e.data);
        console.log("📤 Pushed selectedOrder to parent:", e.data);
      }
      
      const gridInstance = dataGridRef.current?.instance;
      if (gridInstance) {
        gridInstance.selectRowsByIndexes([e.rowIndex]);
      }
    }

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
  }, [props.onSelectOrder]);


  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];

      if (e.row && (e.row.rowType === "data" || e.row.rowType === "detail")) {
        const data = e.row.data;
        const isConfirmed = data.confirmed === true;
        const isRejected = data.rejected === true;
        const isSettled = data.settled === true;
 
        e.items.push(
       {
        text: "Allocate Broker",
        onClick: () => handleAllocateBroker(e.row.data)
      },
      {
        text: "Place",
        onClick: () => handlePlace(e.row.data)
      },
      {
        text: "Cancel Place",
        onClick: () => handleCancelPlace(e.row.data)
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
      handleAllocateBroker,
      handlePlace,
      handleCancelPlace,
      handleExportToExcel,
    ]
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "Allocate Broker":
            console.log("📍 Allocate Broker clicked");
            handleAllocateBroker(selectedRow);
            break;
          case "Place":
            console.log("📍 Place clicked");
            handlePlace(selectedRow);
            break;
          case "Cancel Place":
            handleCancelPlace(selectedRow);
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
      handleAllocateBroker,
      handlePlace,
      handleCancelPlace,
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
          getApiUrl(API_CONFIG.EQUITIES.EQINTERNAL_ORDERS_LIST),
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
        <Column
          dataField="confirmed"
          caption="Status"
          width={40}
          allowHiding={true}
          visible={true}
          cellRender={StatusCell}
          allowSorting={false}
        ></Column>

        <Column dataField="id" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="orderDate"
          caption="Order Date"
          allowHiding={true}
          visible={true}
          width={80}
        ></Column>

        <Column
          dataField="orderNo"
          caption="Order No"
          allowHiding={true}
          visible={true}
          width={80}
        ></Column>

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
            <FaFileAlt /> Internal Order
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div className="card-divider2">Order Broker Details</div>

          {/* Account Summary Grid */}

          <OrderDetailsTexts2
            name="Name."
            value={accountData?.[0]?.accountNo || "UnAssigned"}
          />
          <div className="card-divider2">Order Details</div>

          <div className="inline-row">
            <InLineDatePickerFields
              name="Value Date"
              value={fromDate}
              onDateChange={setFromDate}
            />

            <InLineDatePickerFields
              name="Expiry Date"
              value={toDate}
              onDateChange={setToDate}
            />
          </div>

          <div className="inline-row mt-2">
            <InLineOrderDetailsDropdown
              name="Order Type"
              value={selectedExternalOrderType || ""}
              options={externalOrderTypeOptions}
              onSelect={handleExternalOrderTypeSelect}
            />
            <InLineOrderDetailsDropdown
              name="Counter"
              value={selectedOtherAssetType || ""}
              options={otherAssetTypeOptions}
              onSelect={handleOtherAssetTypeSelect}
            />
          </div>

          <div className="inline-row mt-3">
            <InLineOrderDetailsDropdown
              name="Custodial Group"
              value={selectedCustodialGroup || ""}
              options={custodialGroupOptions}
              onSelect={handleCustodialGroupSelect}
            />

            <div className="">
              <CheckBoxFields
                name="Apply Filters"
                checked={isFilterChecked}
                onCheckedChange={setIsFilterChecked} // Pass the setter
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
               onClick={handleSave}
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>


            {/* Allocate Broker View Modal */}
            <Modal
              isOpen={isAllocateBrokerModalOpen}
              onRequestClose={handleAllocateBrokerCloseModal}
              className="enterprise-modal"
              overlayClassName="enterprise-modal-overlay"
              closeTimeoutMS={300}
            >
              <div className="modal-header">
                <h2 className="modal-title">
                  <FaFileAlt /> Internal Order
                </h2>
                <button className="modal-close-btn" onClick={handleAllocateBrokerCloseModal}>
                  <FaTimes />
                </button>
              </div>
      
              <div className="modal-body">
                {/* Search Section */}
                <form className="search-form" onSubmit={handleSearch}>
                  <div className="search-input-group">
                    <FaSearch className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search Broker..."
                      value={inputValue}
                      onChange={handleInputChange}
                      className="search-input"
                    />
                    <button type="submit" className="search-btn">
                      Search
                    </button>
                  </div>
                </form>
      
                {isSearchActive && <CounterSearchGrid inputed={inputValue} onSelectBroker={handleBrokerSelected} />}
      
      <div className="card-divider2">Broker  Name</div>
      <OrderDetailsTexts
                    name="Name"
                    value={selectedBrokerName || BrokerDetails?.value?.name || "—"}                
                  />
      <div className="card-divider2">Order Details</div>
                {/* Account Summary Grid */}
                <div className="details-grid">
                  <OrderDetailsTexts2
                    name="Value Date"
                    value={selectedInternalOrder?.orderDate || "—"}
                    name2="Expiry Date"
                    value2={
                      selectedInternalOrder?.expiryDate || "—"
                    }
                  />
                    <CheckBoxFields
                name="Expiry Date None"
                checked={isFilterChecked}
                onCheckedChange={setIsFilterChecked} // Pass the setter
              />
                  <OrderDetailsTexts2
                    name="Order Type"
                    value={
                      selectedInternalOrder?.orderTypeName || "-"
                    }
                    name2="Counter"
                    value2={
                      selectedInternalOrder?.counterName || "0.00"
                    }
                  />
                
                  
                </div>

                <div row="inline-row mt-2">
                    <OrderDetailsTexts
                    name="Custodial Group"
                    value={selectedInternalOrder?.custodialGroupName || "—"}                
                  />

                  <CheckBoxFields
                name="Allocate By Value"
                checked={isFilterChecked}
                onCheckedChange={setIsFilterChecked} // Pass the setter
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
      
                  <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white"
                   onClick={handleAllocateBrokerSave}
                  >
                    <FaSave className="w-4 h-4 mr-2" /> Save
                  </ShadcnButton>
                </div>
              </div>
            </Modal>
    </div>
  );
}

export default EQInternalOrdersListGrid;
