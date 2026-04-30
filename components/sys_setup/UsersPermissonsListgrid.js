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
import CounterSearchGrid from "../searchbox/CounterSearchGrid";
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

function UsersPermissonsListgrid(props) {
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
      console.log("Selected order:", employee);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);

  const handleUnCheckAll = useCallback((rowData) => {
    console.log("✅ Reject clicked for:", rowData);
    alert(`Rejecting order ${rowData.orderNo}`);
  }, []);

  const handleCheckAll = useCallback((rowData) => {
    console.log("✅ Un Reject Order clicked for:", rowData);
    alert(`Un-rejecting order ${rowData.orderNo}`);
  }, []);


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
          text: "Check All",
          onClick: () => handleCheckAll(e.row.data),
        });
                  e.items.push({
          text: "Un-Check All",
          onClick: () => handleUnCheckAll(e.row.data),
        });


        setSelectedRow(e.row.data);
      }
    },
    [
     handleCheckAll,
     handleUnCheckAll,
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
      handleCheckAll,
      handleUnCheckAll,
    ]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          userID:props.userID,
          application:"gsam"
        };
        console.log("📋 User ID for fetching roles:", props.userID);
        console.log(
          "📋 User Role List Payload:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.USER_SETUP.USER_ROLES_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅ User Role List Data:", response.data.data);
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
  }, []);

  const contextMenuRef = useRef(null);

  //================Input Saving==================================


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




//************************************************* */
  const [checkedPermissions, setCheckedPermissions] = useState(new Set());
  const [isSaving, setIsSaving] = useState(false);

  // Handle checkbox changes and call API
  const handleCheckboxChange = useCallback(async (rowData, isChecked) => {
    console.log("🔘 Checkbox changed:", {
      id: rowData.id,
      name: rowData.displayName,
      groupName: rowData.groupName,
      isChecked: isChecked
    });

    // Print to console as requested
    if (isChecked) {
      console.log(`✅ CHECKED - ID: ${rowData.id}, Name: ${rowData.displayName}`);
    } else {
      console.log(`❌ UNCHECKED - ID: ${rowData.id}, Name: ${rowData.displayName}`);
    }

    // Update checked permissions set
    setCheckedPermissions(prev => {
      const newSet = new Set(prev);
      if (isChecked) {
        newSet.add(rowData.id);
      } else {
        newSet.delete(rowData.id);
      }
      return newSet;
    });

    // Call API to save the permission change
    try {
      setIsSaving(true);
      
      const payload = {
        userID: props.userID,
        role: rowData.groupName || rowData.id, // Use groupName as role identifier (matching Delphi code)
        status: isChecked
      };

      console.log("📤 Sending to API:", {
        endpoint: API_CONFIG.USER_SETUP.USER_ROLE_ASSIGN,
        payload: payload
      });

      const response = await axios.post(
        getApiUrl(API_CONFIG.USER_SETUP.USER_ROLE_ASSIGN),
        payload
      );

      if (response.data && response.data.success) {
        console.log(`✅ Permission ${isChecked ? 'granted' : 'revoked'} successfully for:`, rowData.displayName);
        
        // Update local data to reflect the change
        setApiData(prevData => 
          prevData.map(item => 
            item.id === rowData.id 
              ? { ...item, isMember: isChecked }
              : item
          )
        );
      } else {
        console.error("❌ API returned unsuccessful response:", response.data);
        // Revert the checkbox change if API call failed
        setCheckedPermissions(prev => {
          const newSet = new Set(prev);
          if (!isChecked) {
            newSet.add(rowData.id);
          } else {
            newSet.delete(rowData.id);
          }
          return newSet;
        });
      }
    } catch (error) {
      console.error("❌ Error updating permission:", error);
      
      // Revert the checkbox change on error
      setCheckedPermissions(prev => {
        const newSet = new Set(prev);
        if (!isChecked) {
          newSet.add(rowData.id);
        } else {
          newSet.delete(rowData.id);
        }
        return newSet;
      });
      
      // Show error message to user
      alert(`Failed to update permission: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  }, [props.userID]);
//**************************************************** */
    // Bulk update permissions (Check All/Uncheck All)
  const handleBulkPermissionUpdate = useCallback(async (shouldCheck) => {
    if (!props.userID) {
      console.error("❌ User ID is required for bulk operations");
      alert("User ID is required");
      return;
    }

    try {
      setIsSaving(true);
      const operations = [];

      // Prepare all API calls
      apiData.forEach(item => {
        const payload = {
          userID: props.userID,
          role: item.groupName || item.id,
          status: shouldCheck
        };
        
        operations.push(
          axios.post(getApiUrl(API_CONFIG.USER_SETUP.USER_ROLE_ASSIGN), payload)
        );
      });

      // Execute all API calls in parallel
      const results = await Promise.allSettled(operations);
      
      // Check results
      const successful = results.filter(result => result.status === 'fulfilled').length;
      const failed = results.filter(result => result.status === 'rejected').length;
      
      console.log(`📊 Bulk update completed: ${successful} successful, ${failed} failed`);
      
      if (failed === 0) {
        // All successful - update local state
        setCheckedPermissions(shouldCheck ? new Set(apiData.map(item => item.id)) : new Set());
        setApiData(prevData => 
          prevData.map(item => ({ ...item, isMember: shouldCheck }))
        );
        
        console.log(`✅ ${shouldCheck ? 'All permissions granted' : 'All permissions revoked'} successfully`);
      } else {
        alert(`Some operations failed: ${successful} successful, ${failed} failed`);
      }
    } catch (error) {
      console.error("❌ Error in bulk permission update:", error);
      alert("Failed to update permissions");
    } finally {
      setIsSaving(false);
    }
  }, [props.userID, apiData]);





  const logCheckedPermissions = useCallback(() => {
    console.log("📋 CURRENTLY CHECKED PERMISSIONS:");
    checkedPermissions.forEach(permissionId => {
      const permission = apiData.find(item => item.id === permissionId);
      if (permission) {
        console.log(`   ID: ${permission.id}, Name: ${permission.displayName}, Group: ${permission.groupName}`);
      }
    });
    console.log(`Total checked: ${checkedPermissions.size}`);
  }, [checkedPermissions, apiData]);


  const onEditorPreparing = useCallback((e) => {
    if (e.dataField === "isMember" && e.row) {
      e.editorOptions.onValueChanged = (event) => {
        handleCheckboxChange(e.row.data, event.value);
      };
      
      // Disable editor while saving
      if (isSaving) {
        e.editorOptions.disabled = true;
      }
    }
  }, [handleCheckboxChange, isSaving]);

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
         onEditorPreparing={onEditorPreparing} // Add this
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 200px)" // Grid Fixed Height
      >
        <Editing
  mode="cell"
  allowUpdating={true}
  allowAdding={false}
  allowDeleting={false}
/>
        <ColumnChooser enabled={true} mode="select" />

        <Column dataField="id" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>

        {/* Basic User Information */}
        <Column
          dataField="application"
          allowHiding={false}
          visible={false}
          width={120}
        >
          <RequiredRule />
        </Column>
      <Column
          dataField="displayName"
          allowHiding={true}
          visible={true}
          width={480}
           allowEditing={false}
        >
          <RequiredRule />
        </Column>

                <Column
          dataField="isMember"
          allowHiding={true}
          visible={true}
          width={80}
        >
        </Column>
       <Column
          dataField="groupName"
          allowHiding={true}
          visible={false} // Keep hidden like in Delphi
          width={200}
        />

        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />

        <Selection mode="single" />

        <Toolbar>
          <Item name="groupPanel" />
          <Item name="searchPanel" location="before" />
          
          {/* Add toolbar items for bulk operations */}
          <Item
            widget="dxButton"
            location="after"
            options={{
              icon: "check",
              text: "Check All",
              onClick: () => {
                console.log("✅ CHECK ALL clicked");
                const allIds = new Set(apiData.map(item => item.id));
                setCheckedPermissions(allIds);
                apiData.forEach(item => {
                  console.log(`✅ CHECKED - ID: ${item.id}, Name: ${item.displayName}`);
                });
              }
            }}
          />
          
          <Item
            widget="dxButton"
            location="after"
            options={{
              icon: "close",
              text: "Uncheck All",
              onClick: () => {
                console.log("❌ UNCHECK ALL clicked");
                setCheckedPermissions(new Set());
                apiData.forEach(item => {
                  console.log(`❌ UNCHECKED - ID: ${item.id}, Name: ${item.displayName}`);
                });
              }
            }}
          />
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


    </div>
  );
}

export default UsersPermissonsListgrid;
