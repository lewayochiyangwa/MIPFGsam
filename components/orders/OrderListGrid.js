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
  FaSyncAlt,
  FaEdit,
  FaTimes,
  FaCheck,
  FaSearch,
  FaFileAlt,
  FaCalculator,
  FaSave,
  FaBan,
} from "react-icons/fa";
import { IconGitBranch } from "@tabler/icons-react"
import { Button as ShadcnButton  } from "@/components/ui/button"
import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel"; // ✅ Add LoadPanel

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./OrderListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, TriangleAlert, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";
import IconRow from "../buttons/IconRow";
import OrderDetailsTexts2 from "./OrderDetailsTexts2";
import GenericTabs  from "../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from '../searchbox/CounterSearchGrid';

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

function OrderListGrid(props) {
  const count = useSelector(state => state.counter) || { accountNo: 'N/A', currCode: 'N/A' };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  const accountDetails = useSelector(state => state.accountdetails);
  const accountData = accountDetails.data;

    const [lastSelectedRowId, setLastSelectedRowId] = useState(null);
  const genericTabsRef = useRef(null);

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
  const [isFiltering, setIsFiltering] = useState(false); // ✅ Filtering locally
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server

  const dataGridRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      setLastSelectedRowId(employee.id);
      console.log("Selected order:", employee);
      store.dispatch(incrementByAmount(employee));

      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, [props.onSelectOrder]);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);

    const refetchGridData = useCallback(async () => {
    setIsLoading(true);
         try {
        const orderListPayload = {
          filter: props.filters?.isFilterChecked,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.ORDERS.ORDERLIST),
          orderListPayload
        );

        console.log("📥 ZZ Refetch response:", response);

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
  }, [props.filters.showFilters, lastSelectedRowId]);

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

  const handleConfirm = useCallback(async(rowData) => {
     try {
    const payload = {
      orderID:rowData.id, // Use appropriate ID field
      status:true
    };

    const response = await fetch(getApiUrl(API_CONFIG.ORDERS.ORDER_CONFIRM), {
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
      alert(`Transaction ${rowData.id || rowData.id} Confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transactionxxx: ${error.message}`);
  }
  }, [refetchGridData]);

  const handleUnConfirm = useCallback(async(rowData) => {
    console.log("✅ Un Confirm Order clicked for:", rowData);
       try {
    const payload = {
      orderID:rowData.id, // Use appropriate ID field
      status:false
    };

    const response = await fetch(getApiUrl(API_CONFIG.ORDERS.ORDER_CONFIRM), {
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
      alert(`Transaction ${rowData.id || rowData.id} Un-confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
    //  throw new Error(result.message || "Failed to confirm transaction");
     alert(`Error confirming transaction: ${result.data}`);
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
  }, [refetchGridData]);

  const handleReject = useCallback((rowData) => {
    console.log("✅ Reject clicked for:", rowData);
    alert(`Rejecting order ${rowData.orderNo}`);
  }, []);

  const handleUnReject = useCallback((rowData) => {
    console.log("✅ Un Reject Order clicked for:", rowData);
    alert(`Un-rejecting order ${rowData.orderNo}`);
  }, []);


const handlePrintDealNote = useCallback(async (rowData) => {
  console.log("✅ Print Deal Note clicked for:", rowData);
  console.log("post json payload:", { dealId: rowData.id });
  try {
    const response = await fetch( getApiUrl2(API_CONFIG2.REPORTS.DEAL_NOTES), {//'http://localhost:8300/v1/api/DealNotes'
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        dealId: rowData.id
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }
}, []);

  const handleEmailDealNote = useCallback((rowData) => {
    console.log("✅ Email Deal Note clicked for:", rowData);
    alert(`Emailing deal note for order ${rowData.orderNo}`);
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
    // Handle right-click for context menu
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

        if(props.onSelectOrder){
           props.onSelectOrder(e.data);
        }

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
    } else if (e.data) {
      // Handle regular left-click and MasterDetail expansion
      console.log("✅ Row clicked:", e.data);
      setSelectedRow(e.data);
      if (props.onSelectOrder) {
        props.onSelectOrder(e.data);
      }
    }
  }, [props.onSelectOrder]);

  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];

      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;
        const isConfirmed = data.confirmed === true;
        const isRejected = data.rejected === true;

        e.items.push(
          {
            text: "New Order",
            icon: "file",
            cssClass: "add-button",
            onClick: () => handleNewOrder(e.row.data),
          },
          {
            text: "Go To Placement",
            icon: "forward",
            onClick: () => handleGoToPlacement(e.row.data),
          },
          {
            text: "Confirm",
            icon: "check",
            onClick: () => handleConfirm(e.row.data),
            disabled: isConfirmed,
          },
          {
            text: "Un Confirm Order",
            icon: "undo",
            onClick: () => handleUnConfirm(e.row.data),
          },
          {
            text: "Reject Order",
            icon: "close",
             cssClass: "reject-button",
            onClick: () => handleReject(e.row.data),
            disabled: isRejected,
          },
          {
            text: "Un Reject Order",
            icon: "redo",
            onClick: () => handleUnReject(e.row.data),
          },
                    {
            text: "Print Deal Note",
            icon: "print",
            onClick: () => handlePrintDealNote(e.row.data),
          },
                              {
            text: "Email Deal Note",
            icon: "email",
            cssClass: "context-menu-email",
            onClick: () => handleEmailDealNote(e.row.data),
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
      handlePrintDealNote,
      handleEmailDealNote,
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
          filter: props.filters?.isFilterChecked,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.ORDERS.ORDERLIST),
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
  }, [props.filters?.isFilterChecked]); // Only runs on mount

  // ✅ Filter effect - shows filtering indicator
useEffect(() => {
  if (rawData.length === 0) return;

  const applyFilters = () => {
    // ✅ Only show filtering indicator if filters are actually being applied
    const hasActiveFilters = props.filters && (
      props.filters.showConfirmed ||
      props.filters.showRejected ||
      props.filters.showUnsettled ||
      props.filters.showSettled ||
      props.filters.fromDate ||
      props.filters.toDate
    );

    if (hasActiveFilters) {
      setIsFiltering(true);
    }

    setTimeout(() => {
      let filteredData = rawData;

      if (hasActiveFilters) {
        filteredData = rawData.filter((order) => {
          let passesFilter = false;

          const hasStatusFilter =
            props.filters.showConfirmed ||
            props.filters.showRejected ||
            props.filters.showUnsettled ||
            props.filters.showSettled;

          if (hasStatusFilter) {
            if (props.filters.showConfirmed && order.confirmed === true) {
              passesFilter = true;
            }
            if (props.filters.showRejected && order.rejected === true) {
              passesFilter = true;
            }
            if (props.filters.showUnsettled && order.settled !== true) {
              passesFilter = true;
            }
            if (props.filters.showSettled && order.settled === true) {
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
    }, hasActiveFilters ? 100 : 0); // ✅ No delay if no filters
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
        style={{ fontSize: '12px' }}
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
          dataField="counterpartyName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="userName" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="valueDate" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="maturityDate" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="rate" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="nominal" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="maturityValue" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="status" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="tenor" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="creationDate"
          allowHiding={true}
          visible={true}
          width={100}
        >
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
              icon="add" 
              hint="New" 
              onClick={() => handleOpenModal()} 
            />
          </Item>

          <Item location="before">
            <Button
              className="edit-button"
              icon="edit"
              hint="Edit"
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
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
                disabled={selectedEmployee?.confirmed || selectedEmployee?.rejected}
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
              disabled={selectedEmployee?.confirmed || selectedEmployee?.rejected}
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
            <FaFileAlt /> Order Details
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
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
                placeholder="Search account or deal..."
                value={inputValue}
                onChange={handleInputChange}
                className="search-input"
              />
              <button type="submit" className="search-btn">
                Search
              </button>
            </div>
          </form>

          {isSearchActive && <CounterSearchGrid inputed={inputValue} />}

          {/* Account Summary Grid */}
          <div className="details-grid">
            <OrderDetailsTexts2
              name="Account No."
              value={accountData?.[0]?.accountNo || "—"}
              name2="Order Limit"
              value2={
                accountDetails?.data?.[0]?.creditLimit?.toFixed(2) || "0.00"
              }
            />
            <OrderDetailsTexts2
              name="Security Value"
              value={
                accountDetails?.data?.[0]?.securityValue?.toFixed(2) || "0.00"
              }
              name2="Cover Value"
              value2={
                accountDetails?.data?.[0]?.coverValue?.toFixed(2) || "0.00"
              }
            />
            <OrderDetailsTexts2
              name="Currency"
              value={count.currCode || "—"}
              name2="Book Size Limit"
              value2={
                accountDetails?.data?.[0]?.actualCredit?.toFixed(2) || "0.00"
              }
            />
          </div>

          {/* Tabs */}
          <div className="tabs-container">
            <GenericTabs 
           
              ref={genericTabsRef}
              handleInterestMaturityChange={handleInterestMaturityChange}
              onCalculationDataChange={handleInterestMaturityChange}
              onOrderSaved={refetchGridData}
              onOrderSaveComplete={handleCloseModal}
            />
          </div>

          {/* Calculation Summary */}
          <div className="calculation-summary">
            <h3>
              <FaCalculator /> Calculation Summary
            </h3>
            {calculationData ? (
              <OrderDetailsTexts2
                name="Interest"
                value={formatCurrency(calculationData.interest)}
                name2="Maturity Value"
                value2={formatCurrency(calculationData.maturityValue)}
              />
            ) : (
              <p style={{ color: "#999", fontSize: "14px" }}>Enter parameters and calculate to see results</p>
            )}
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
              onClick={() => genericTabsRef.current?.orderListModalSave?.()}
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default OrderListGrid;