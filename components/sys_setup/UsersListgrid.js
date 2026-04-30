import React, { useCallback, useEffect, useState, useRef } from "react";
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
  Settings2,
  Wrench,
  WrenchIcon,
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
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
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
import "./UsersListgrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../buttons/IconRow";
import InLineCheckFieldsFields3 from "../orders/InLineCheckFieldsFields3";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
import GenericTabs from "../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import UsersPermissonsListgrid from "./UsersPermissonsListgrid";
import { set } from "zod";

// components/InLineOrderDetailsDropdown.jsx

function InLineOrderDetailsDropdownMy({
  name,
  value,
  options = [],
  onSelect,
  placeholder = "Select...",
  loading = false,
}) {
  const handleChange = (e) => {
    const selectedValue = e.target.value;
    onSelect(selectedValue);
  };

  return (
    <div className="form-field">
      <label className="form-label">{name}</label>
      <div className="form-input-container">
        <select
          className="form-select"
          value={value || ""}
          onChange={handleChange}
          disabled={loading}
        >
          <option value="">{loading ? "Loading..." : placeholder}</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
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

function UsersListgrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

  const handleOpenModal = () => setIsModalOpen(true);

  /*const handleInput = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };*/
  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // ✅ Loading from server
  const [isFiltering, setIsFiltering] = useState(false); // ✅ Filtering locally
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server
  const [selectedUser, setSelectedUser] = useState([]);
  const [userGroups, setUserGroups] = useState([]);
  const [loadingUserGroups, setLoadingUserGroups] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedUserGroup, setSelectedUserGroup] = useState("");

  const [rawUserGroups, setRawUserGroups] = useState([]); // Raw API data for prefilling


  //===============Branch ==============================
  const clientParamsState = useSelector((state) => state.clientparams);
  const branchRawData = clientParamsState?.data?.Branch || [];
  const assetTypeRawData = clientParamsState?.data?.InstrumentType || [];

  // Format dropdown options
  const branchOptions = React.useMemo(() => {
    console.log("Mapping Branch Dropdown:", branchRawData);
    const formatted = branchRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Formatted Branch Options:", formatted);
    return formatted;
  }, [branchRawData]);
  //============================================

  const handleBranchSelect = useCallback((branchId) => {
    setSelectedBranch(branchId);
    console.log("Selected branch:", branchId);
  }, []);

  const [equities, setEquities] = useState(false);
  const [moneyMarket, setMoneyMarket] = useState(false);
  const [uniTrusts, setUniTrusts] = useState(false);
  const [property, setProperty] = useState(false);
  const [securityAdministrator, setSecurityAdministrator] = useState(false);
  const [administrator, setAdministrator] = useState(false);
  const [superUser, setSuperUser] = useState(false);
  const [active, setActive] = useState(false);
  const [showSignature, setShowSignature] = useState(false);

  // Helper function to reset all permissions
  const resetPermissions = useCallback(() => {
    setEquities(false);
    setMoneyMarket(false);
    setUniTrusts(false);
    setProperty(false);
    setSecurityAdministrator(false);
    setAdministrator(false);
    setSuperUser(false);
    setActive(false);
    setShowSignature(false);
  }, []);

  const dataGridRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      setSelectedUser(employee);
      console.log("Selected order:", employee);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);

  // Helper function to format currency
  const formatCurrency = (value) => {
    if (!value && value !== 0) return "0.00";
    return Number(value).toFixed(2);
  };

  useEffect(() => {
    const fetchUserGroups = async () => {
      setLoadingUserGroups(true);
      try {
        const response = await axios.get(
          getApiUrl(API_CONFIG.USER_SETUP.USER_GROUPS_PARAMS)
        );

        if (
          response.data &&
          response.data.status === "Ok" &&
          response.data.data.UserGroups
        ) {
          const apiUserGroups = response.data.data.UserGroups;

          // Store raw data for prefilling
          setRawUserGroups(apiUserGroups);

          // Transform for dropdown
          const transformedUserGroups = apiUserGroups.map((group) => ({
            label: group.name,
            value: group.id.toString(),
          }));

          setUserGroups(transformedUserGroups);
          console.log("✅ User Groups loaded:", apiUserGroups);
        } else {
          console.warn("No user groups data found in response");
          setRawUserGroups([]);
          setUserGroups([]);
        }
      } catch (error) {
        console.error("❌ Error fetching user groups:", error);
        setRawUserGroups([]);
        setUserGroups([]);
      } finally {
        setLoadingUserGroups(false);
      }
    };

    fetchUserGroups();
  }, []);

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
  if (selectedEmployee) {
    console.log("Editing user:", selectedEmployee);
    
    // Prefill form data with selected user's details
    setFormData({
      loginName: selectedEmployee.loginName || "",
      fullName: selectedEmployee.fullName || "",
      password: "", // Don't prefill password for security
      userGroup: selectedEmployee.userGroup || 0,
      branchID: selectedEmployee.branchID || 0,
      emailAddress: selectedEmployee.emailAddress || "",
      limit: selectedEmployee.limit || 0,
      maximumTotalPlacements: selectedEmployee.maximumTotalPlacements || 0,
      defaultModule: selectedEmployee.defaultModule || "",
      allowEquities: selectedEmployee.equities || false,
      allowUnitTrusts: selectedEmployee.uniTrusts || false,
      allowMoneyMarket: selectedEmployee.moneyMarket || false,
      allowProperty: selectedEmployee.property || false,
      active: selectedEmployee.active || false,
      securityAdministrator: selectedEmployee.securityAdministrator || false,
      administrator: selectedEmployee.admin || false,
      superUser: selectedEmployee.superUser || false,
      showSignature: selectedEmployee.showSignature || false,
      userID: selectedEmployee.id || 0, // Set the actual user ID for update
      update: true, // Set to true for editing existing user
      delete: false,
    });

    // Prefill dropdown selections
    setSelectedBranch(selectedEmployee.branchID?.toString() || "");
    setSelectedUserGroup(selectedEmployee.userGroup?.toString() || "");

    // Prefill permission checkboxes
    setEquities(selectedEmployee.equities || false);
    setMoneyMarket(selectedEmployee.moneyMarket || false);
    setUniTrusts(selectedEmployee.uniTrusts || false);
    setProperty(selectedEmployee.property || false);
    setSecurityAdministrator(selectedEmployee.securityAdministrator || false);
    setAdministrator(selectedEmployee.admin || false);
    setSuperUser(selectedEmployee.superUser || false);
    setActive(selectedEmployee.active || false);
    setShowSignature(selectedEmployee.showSignature || false);

    // Open the modal
    setIsModalOpen(true);
    
    console.log("✅ Modal opened for editing user:", selectedEmployee.fullName);
    return;
  }
  
  if (selectedRow) {
    console.log("Editing from context menu:", selectedRow);
    
    // Similar prefilling logic for context menu selection
    setFormData({
      loginName: selectedRow.loginName || "",
      fullName: selectedRow.fullName || "",
      password: "",
      userGroup: selectedRow.userGroup || 0,
      branchID: selectedRow.branchID || 0,
      emailAddress: selectedRow.emailAddress || "",
      limit: selectedRow.limit || 0,
      maximumTotalPlacements: selectedRow.maximumTotalPlacements || 0,
      defaultModule: selectedRow.defaultModule || "",
      allowEquities: selectedRow.equities || false,
      allowUnitTrusts: selectedRow.uniTrusts || false,
      allowMoneyMarket: selectedRow.moneyMarket || false,
      allowProperty: selectedRow.property || false,
      active: selectedRow.active || false,
      securityAdministrator: selectedRow.securityAdministrator || false,
      administrator: selectedRow.admin || false,
      superUser: selectedRow.superUser || false,
      showSignature: selectedRow.showSignature || false,
      userID: selectedRow.id || 0,
      update: true,
      delete: false,
    });

    setSelectedBranch(selectedRow.branchID?.toString() || "");
    setSelectedUserGroup(selectedRow.userGroup?.toString() || "");

    setEquities(selectedRow.equities || false);
    setMoneyMarket(selectedRow.moneyMarket || false);
    setUniTrusts(selectedRow.uniTrusts || false);
    setProperty(selectedRow.property || false);
    setSecurityAdministrator(selectedRow.securityAdministrator || false);
    setAdministrator(selectedRow.admin || false);
    setSuperUser(selectedRow.superUser || false);
    setActive(selectedRow.active || false);
    setShowSignature(selectedRow.showSignature || false);

    setIsModalOpen(true);
    console.log("✅ Modal opened for editing user from context menu:", selectedRow.fullName);
    return;
  }
  
  alert("Please select a user before clicking Edit.");
}, [selectedRow, selectedEmployee]);

  const doReject = useCallback(async () => {
    if (!selectedEmployee) {
      alert("Please select a user before clicking Reject.");
      return;
    }

    // Show confirmation dialog instead of directly rejecting
    setIsConfirmDialogOpen(true);
    setPendingAction("reject");
  }, [selectedEmployee]);

  // Handle confirmed rejection
  const handleConfirmReject = useCallback(async () => {
    if (!selectedEmployee) {
      alert("No user selected");
      return;
    }

    console.log("Deleting user:", selectedEmployee);
    setIsSaving(true);
    setSaveMessage("");

    try {
      // Prepare the data for API - replicate handleSave structure but set fields to NULL except delete/update/userID
      const payload = {
        loginName: "string",
        fullName: "string",
        password: "string",
        userGroup: 0,
        branchID: 0,
        emailAddress: "string",
        limit: 0,
        maximumTotalPlacements: 0,
        defaultModule: "string",
        allowEquities: true,
        allowUnitTrusts: true,
        allowMoneyMarket: true,
        allowProperty: true,
        active: true,
        securityAdministrator: true,
        administrator: true,
        superUser: true,
        showSignature: true,
        userID: selectedEmployee.id,
        update: false,
        delete: true,
      };

      console.log("Deleting user with payload:", payload);
      console.log("📋 JSON PAYLOAD FOR POSTMAN:");
      console.log(JSON.stringify(payload, null, 2));

      const response = await axios.post(
       getApiUrl(API_CONFIG.USER_SETUP.USER_CREATE),
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        if (response.data.status === "Ok") {
          setSaveMessage(
            `User "${selectedEmployee.fullName}" deleted successfully!`
          );
          console.log("User deletion response:", response.data);

          // Refresh grid data after successful deletion
          setTimeout(() => {
            setApiData((prevData) =>
              prevData.filter((user) => user.id !== selectedEmployee.id)
            );
            setSelectedEmployee(null);
            setSaveMessage("");
          }, 1500);
        } else {
          throw new Error(response.data.message || "Failed to delete user");
        }
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      setSaveMessage(
        `Error: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setIsSaving(false);
      setIsConfirmDialogOpen(false);
      setPendingAction(null);
    }
  }, [selectedEmployee]);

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
        const isConfirmed = data.confirmed === true;
        const isRejected = data.rejected === true;
        const isSettled = data.settled === true;
        const isSettlementConfirmed = data.settlementConfirmed === true;
        const isMatured = data.matured === true;
        const isMaturitySettled = data.maturitySettled === true;
        const isMaturitySettlementConfirmed =
          data.maturitySettlementConfirmed === true;

        e.items.push({
          text: "Export to Excel",
          icon: "export",
          onClick: () => handleExportToExcel(e.row.data),
        });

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

        const response = await axios.get(
          getApiUrl(API_CONFIG.USER_SETUP.USER_LIST)
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅ User List Data:", response.data.data);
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

  const contextMenuRef = useRef(null);

  //================Input Saving==================================

  const [formData, setFormData] = useState({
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
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Update the handleInput function to properly handle different input types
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

  // Handle dropdown selections
  const handleDropdownSelect = (fieldName, value) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value === "" ? 0 : parseInt(value),
    }));
  };

  // Main save function
  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage("");

    try {
      // Prepare the data for API
      const payload = {
        ...formData,
        userGroup: selectedUserGroup ? parseInt(selectedUserGroup) : 0,
        branchID: selectedBranch ? parseInt(selectedBranch) : 0,
        allowEquities: equities,
        allowUnitTrusts: uniTrusts,
        allowMoneyMarket: moneyMarket,
        allowProperty: property,
        securityAdministrator: securityAdministrator,
        administrator: administrator, // Make sure this matches your state
        superUser: superUser,
        active: active,
        showSignature: showSignature,
        userID: 0, // Typically 0 for new users
        update: false, // Typically false for new users
        delete: false, // Typically false for new users
      };

      console.log("Saving user data:", payload);

      const response = await axios.post(
        getApiUrl(API_CONFIG.USER_SETUP.USER_CREATE),
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        setSaveMessage("User created successfully!");
        console.log("User creation response:", response.data);

        // Close modal after successful save
        setTimeout(() => {
          handleCloseModal();
          // Optionally refresh the grid data
          // refreshGridData();
        }, 1500);
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error creating user:", error);
      setSaveMessage(
        `Error: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Update your existing handlers to sync with formData
  /*const handleBranchSelect = useCallback((branchId) => {
    setSelectedBranch(branchId);
    setFormData(prev => ({ ...prev, branchID: branchId ? parseInt(branchId) : 0 }));
  }, []);*/

  const handleUserGroupSelect = useCallback(
    (userGroupId) => {
      setSelectedUserGroup(userGroupId);
      setFormData((prev) => ({
        ...prev,
        userGroup: userGroupId ? parseInt(userGroupId) : 0,
      }));

      //=====================
      setSelectedUserGroup(userGroupId);
      console.log("Selected user group:", userGroupId);

      // Find the selected user group from the raw API data
      const selectedGroup = rawUserGroups.find(
        (group) => group.id === parseInt(userGroupId)
      );

      if (selectedGroup) {
        console.log("📋 Prefilling permissions for:", selectedGroup.name);

        // Prefill all the permission states
        setEquities(selectedGroup.equities || false);
        setMoneyMarket(selectedGroup.moneyMarket || false);
        setUniTrusts(selectedGroup.uniTrusts || false);
        setProperty(selectedGroup.property || false);

        setSecurityAdministrator(selectedGroup.securityAdministrator || false);
        setAdministrator(selectedGroup.admin || false);
        setSuperUser(selectedGroup.superUser || false);
        setActive(selectedGroup.active || false);
        setShowSignature(selectedGroup.showSignature || false);
      } else {
        // Reset to defaults if no group selected or group not found
        console.log("❌ No user group found, resetting permissions");
        resetPermissions();
      }
      //=======================

      // ... existing user group prefilling logic ...
    },
    [rawUserGroups]
  );

  // Update checkbox handlers to sync with formData
  const handleCheckboxChange = (fieldName, value) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
  };

  // Reset form when modal closes
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
    setFormData({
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
    });
    resetPermissions();
    setSelectedBranch("");
    setSelectedUserGroup("");
    setSaveMessage("");
  };

  // ... rest of your existing code ...
  //==============================================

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

        <Column dataField="id" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>

        {/* Basic User Information */}
        <Column
          dataField="loginName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="fullName"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="emailAddress"
          allowHiding={true}
          visible={false}
          width={180}
        >
          <RequiredRule />
        </Column>

        {/* User Group Information */}
        <Column
          dataField="userGroup"
          allowHiding={true}
          visible={false}
          width={80}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="userGroupName"
          allowHiding={true}
          visible={false}
          width={160}
        >
          <RequiredRule />
        </Column>

        {/* Branch Information */}
        <Column
          dataField="branchID"
          allowHiding={true}
          visible={false}
          width={80}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="branchName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>

        {/* Status and Activity */}
        <Column dataField="active" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>

        <Column
          dataField="deleted"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="loggedIn"
          allowHiding={true}
          visible={false}
          width={100}
        >
          <RequiredRule />
        </Column>

        <Column dataField="status" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>

        <Column dataField="orphan" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>

        {/* Security and Permissions */}
        <Column
          dataField="securityAdministrator"
          allowHiding={true}
          visible={false}
          width={120}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="superUser"
          allowHiding={true}
          visible={false}
          width={100}
        >
          <RequiredRule />
        </Column>

        <Column dataField="admin" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>

        {/* Module Permissions */}
        <Column
          dataField="equities"
          allowHiding={true}
          visible={true}
          width={90}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="uniTrusts"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="moneyMarket"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="property"
          allowHiding={true}
          visible={true}
          width={90}
        >
          <RequiredRule />
        </Column>

        {/* User Preferences */}
        <Column
          dataField="defaultModule"
          allowHiding={true}
          visible={true}
          width={130}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="showSignature"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="loginCount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>

        {/* Limits and Restrictions */}
        <Column dataField="limit" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>

        <Column
          dataField="maximumTotalPlacements"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>

        {/* System Information */}
        <Column
          dataField="sqlUserID"
          allowHiding={true}
          visible={false}
          width={80}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="creationDate"
          allowHiding={true}
          visible={true}
          width={140}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="passwordExpiryDate"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>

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
              icon="edit"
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
                doReject();
                console.log("Reject clicked");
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
            <FaFileAlt /> User
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Save message display */}
          {saveMessage && (
            <div
              className={`save-message ${
                saveMessage.includes("Error") ? "error" : "success"
              }`}
            >
              {saveMessage}
            </div>
          )}

          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>User Details</Tab>
              <Tab>Permissions</Tab>
            </TabList>

            <TabPanel>
              <div className="card-divider2">Basic Details</div>

              <div className="inline-row">
                <InLineOrderDetailsFields
                  name="loginName"
                  placeholder="Enter login name"
                  value={formData.loginName}
                  onInput={handleInput}
                />
                <InLineOrderDetailsFields
                  name="maximumTotalPlacements"
                  placeholder="0"
                  value={formData.maximumTotalPlacements}
                  onInput={handleNumberInput}
                />
              </div>

              <div className="inline-row mt-3">
                <InLineOrderDetailsFields
                  name="fullName"
                  placeholder="Enter full name"
                  value={formData.fullName}
                  onInput={handleInput}
                />
                <InLineOrderDetailsFields
                  name="password"
                  placeholder="Enter password"
                  type="password"
                  value={formData.password}
                  onInput={handleInput}
                />
              </div>

              <div className="inline-row mt-3">
                <InLineOrderDetailsFields
                  name="emailAddress"
                  placeholder="Enter email address"
                  value={formData.emailAddress}
                  onInput={handleInput}
                />
                <InLineOrderDetailsFields
                  name="verifyPassword"
                  placeholder="Verify password"
                  type="password"
                  onInput={handleInput}
                />
              </div>

              <div className="inline-row mt-3">
                <InLineOrderDetailsFields
                  name="limit"
                  placeholder="0"
                  value={formData.limit}
                  onInput={handleNumberInput}
                />
                <InLineOrderDetailsDropdown
                  name="branchID"
                  value={selectedBranch}
                  options={branchOptions}
                  onSelect={handleBranchSelect}
                  placeholder="Select Branch"
                />
              </div>

              <div className="card-divider2">Access Information</div>

              <div className="inline-row mt-3">
                <InLineOrderDetailsDropdown
                  name="userGroup"
                  value={selectedUserGroup}
                  options={userGroups}
                  onSelect={handleUserGroupSelect}
                  loading={loadingUserGroups}
                  placeholder="Select User Group"
                />
                <InLineOrderDetailsFields
                  name="defaultModule"
                  placeholder="Enter default module"
                  value={formData.defaultModule}
                  onInput={handleInput}
                />
              </div>

              {/* Checkbox fields */}
              <InLineCheckFieldsFields3
                name="Equities"
                checked={equities}
                onCheckedChange={(checked) => {
                  setEquities(checked);
                  handleCheckboxChange("allowEquities", checked);
                }}
                name2="Money Market"
                checked2={moneyMarket}
                onCheckedChange2={(checked) => {
                  setMoneyMarket(checked);
                  handleCheckboxChange("allowMoneyMarket", checked);
                }}
                name3="Unit Trusts"
                checked3={uniTrusts}
                onCheckedChange3={(checked) => {
                  setUniTrusts(checked);
                  handleCheckboxChange("allowUnitTrusts", checked);
                }}
              />

              <InLineCheckFieldsFields3
                name="Property"
                checked={property}
                onCheckedChange={(checked) => {
                  setProperty(checked);
                  handleCheckboxChange("allowProperty", checked);
                }}
                name2="Security Admin"
                checked2={securityAdministrator}
                onCheckedChange2={(checked) => {
                  setSecurityAdministrator(checked);
                  handleCheckboxChange("securityAdministrator", checked);
                }}
                name3="Administrator"
                checked3={administrator}
                onCheckedChange3={(checked) => {
                  setAdministrator(checked);
                  handleCheckboxChange("administrator", checked);
                }}
              />

              <InLineCheckFieldsFields3
                name="Super User"
                checked={superUser}
                onCheckedChange={(checked) => {
                  setSuperUser(checked);
                  handleCheckboxChange("superUser", checked);
                }}
                name2="Active"
                checked2={active}
                onCheckedChange2={(checked) => {
                  setActive(checked);
                  handleCheckboxChange("active", checked);
                }}
                name3="Show Signature"
                checked3={showSignature}
                onCheckedChange3={(checked) => {
                  setShowSignature(checked);
                  handleCheckboxChange("showSignature", checked);
                }}
              />
            </TabPanel>

            <TabPanel>
              {/* Add permissions tab content here if needed */}
              <div className="permissions-content">
                <p>
                 <UsersPermissonsListgrid userID={selectedUser.id} />
                </p>
              </div>
            </TabPanel>
          </Tabs>

          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={close}
            >
              <Settings2 className="w-4 h-4 mr-2" />
              Remove
            </ShadcnButton>

            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={close}
            >
              <Wrench className="w-4 h-4 mr-2" />
              Repair
            </ShadcnButton>

            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={close}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <FaSave className="w-4 h-4 mr-2" />
                  Save
                </>
              )}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* Confirmation Dialog for Reject/Delete */}
      <Modal
        isOpen={isConfirmDialogOpen}
        onRequestClose={() => {
          setIsConfirmDialogOpen(false);
          setPendingAction(null);
        }}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        style={{
          content: {
            maxWidth: "500px",
          },
        }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaCheck /> Confirm Delete User
          </h2>
          <button
            className="modal-close-btn"
            onClick={() => {
              setIsConfirmDialogOpen(false);
              setPendingAction(null);
            }}
          >
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: "16px", marginBottom: "20px", color: "#333" }}>
            Are you sure you want to delete user{" "}
            <strong>"{selectedEmployee?.fullName}"</strong>?
          </p>
          <p style={{ fontSize: "14px", color: "#666", marginBottom: "20px" }}>
            This action cannot be undone. The user will be permanently removed from the system.
          </p>

          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={() => {
                setIsConfirmDialogOpen(false);
                setPendingAction(null);
              }}
            >
              <FaTimes className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={handleConfirmReject}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Deleting...
                </>
              ) : (
                <>
                  <FaCheck className="w-4 h-4 mr-2" />
                  Yes, Delete
                </>
              )}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default UsersListgrid;
