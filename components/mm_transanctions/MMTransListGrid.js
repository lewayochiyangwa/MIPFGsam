import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";

import {
  Scrolling,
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

import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "../grid/App.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, TriangleAlert, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

import API_CONFIG2, {  } from "@/config/apiConfig2";
import IconRow from "../buttons/IconRow";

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

function MMTransListGrid(props) {
  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // ✅ Loading from server
  const [isFiltering, setIsFiltering] = useState(false); // ✅ Filtering locally
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server

  const dataGridRef = useRef(null);

      // Function to refetch grid data
    const refetchGridData = useCallback(async () => {
      setIsLoading(true);
      //=========================
      setIsLoading(true);
      try {
        const orderListPayload = {
          filter: false,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.MMTRANS_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data); // Store raw data
          setApiData(response.data.data); // Initially show all data

          if (props.setShowFilteredClientNum) {
            props.setShowFilteredClientNum(response.data.data.length);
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
      fetchData();
      //========================
    
    }, []);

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

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

  const handleGoToPlacement = useCallback((rowData) => {
    console.log("✅ Go To Placement clicked for:", rowData);
    alert(`Going to placement for ${rowData.counterpartyName}`);
  }, []);

const handleConfirm = useCallback(async (rowData) => {
  console.log("✅ Confirm clicked for:", rowData);
  
  try {
    const payload = {
      transactionID: rowData.transactionID || rowData.id, // Use appropriate ID field
      status: true,
      sendSMS: false
    };

    const response = await fetch(getApiUrl(API_CONFIG.TRANSACTION.TRANS_CONFIRM), {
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
      // You might want to refresh the data or update the UI here
       await refetchGridData();
     // alert(`Transaction ${rowData.orderNo || rowData.transactionID} confirmed successfully!`);
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error.message);
   // alert(`Error confirming transaction: ${error.message}`);
  }
}, [refetchGridData]);

const handleUnConfirm = useCallback(async (rowData) => {
  console.log("✅ Confirm clicked for:", rowData);
  
  try {
    const payload = {
      transactionID: rowData.transactionID || rowData.id, // Use appropriate ID field
      status: false,
      sendSMS: false
    };

    const response = await fetch(getApiUrl(API_CONFIG.TRANSACTION.TRANS_CONFIRM), {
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
      console.log("✅ Transaction Un-confirmed successfully:", result.message);
      // You might want to refresh the data or update the UI here
     // alert(`Transaction ${rowData.orderNo || rowData.transactionID} Un-confirmed successfully!`);
     await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error.message);
 
  }
}, [refetchGridData]);

const handleReject = useCallback(async (rowData) => {
  console.log("✅ Rejected clicked for:", rowData);
  
  try {
    const payload = {
      transactionID: rowData.transactionID || rowData.id, // Use appropriate ID field
      status: true
    };

    const response = await fetch(getApiUrl(API_CONFIG.TRANSACTION.TRANS_REJECT), {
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
      console.log("✅ Transaction rejected successfully:", result.message);

     await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to reject transaction");
    }
    
  } catch (error) {
    console.error("❌ Error rejecting transaction:", error.message);
   
  }
}, [refetchGridData]);

const handlePrintTicket = useCallback(async (rowData) => {
  console.log("✅ Print Deal Note clicked for:", rowData);
  console.log("post json payload:", { dealId: rowData.id });
  try {
    const response = await fetch( getApiUrl2(API_CONFIG2.REPORTS.TRANS_TICKET), {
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

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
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
          disabled: isConfirmed || isRejected, // Can't confirm if already confirmed or rejected
        },
        {
          text: "Un-Confirm Transaction",
          onClick: () => handleUnConfirm(e.row.data),
          disabled: !isConfirmed || isRejected, // Can only unconfirm if confirmed and not rejected
        },
        {
          text: "Reject Transaction",
          icon: "revert",
          onClick: () => handleReject(e.row.data),
          disabled: isRejected || isConfirmed, // Can't reject if already rejected or confirmed
        },
        {
          text: "Print Ticket",
          icon: "print",
          onClick: () =>handlePrintTicket(e.row.data), // Fixed function name
          disabled: isRejected, // Can't print if rejected
        },
        {
          text: "Print RTGS Form",
          icon: "print",
          onClick: () => {},//handlePrintRTGS(e.row.data), // Fixed function name
          disabled: !isConfirmed || isRejected || data.currCode !== "ZiG", // Only available for confirmed, non-rejected ZiG transactions
        },
        {
          text: "View Client Accounts",
          onClick: () => handleViewClientAccounts(e.row.data), // Fixed function name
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
    handlePrintTicket, // Fixed function name
  ////  handlePrintRTGS, // Fixed function name
   // handleViewClientAccounts, // Fixed function name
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
          case "Print Ticket":
            handlePrintTicket(selectedRow);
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
      handlePrintTicket, // Fixed function name
      handleExportToExcel,
    ]
  );




  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          filter: false,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.MMTRANS_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data); // Store raw data
          setApiData(response.data.data); // Initially show all data

          if (props.setShowFilteredClientNum) {
            props.setShowFilteredClientNum(response.data.data.length);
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
    };

    fetchData();
  }, []); // Only runs on mount

  // ✅ Filter effect - shows filtering indicator
  useEffect(() => {
    if (rawData.length === 0) return;

    const applyFilters = () => {
      // ✅ Only show filtering indicator if filters are actually being applied
      const hasActiveFilters =
        props.filters &&
        (props.filters.showConfirmed ||
          props.filters.showRejected ||
          props.filters.showUnsettled ||
          props.filters.showSettled ||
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
        message="Loading..."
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
        <Scrolling mode="standard" />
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
        <Column
          fontSize="12px"
          dataField="creationDate"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="accountTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="transactionType"
          allowHiding={true}
          visible={true}
          width={100}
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
          dataField="clientNo"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="accountName"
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
          dataField="narrative"
          allowHiding={true}
          visible={true}
          width={150}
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
          dataField="balAccountName"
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
        <Column
          dataField="transactionInstruction"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="actualBalance"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="availableBalance"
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
              onClick={() => console.log("Refresh clicked")}
            />
          </Item>
          <Item location="before">
            <Button
              className="add-button"
              icon="plus"
              hint="New"
              onClick={() => handleOpenModal()}
            />
          </Item>

       
          <Item location="before">
            <Button
              text="View Options"
              icon="doc"
              hint="View Options"
              onClick={() => {
                console.log("View Options clicked");
                if (props.onViewOptionsClick) {
                  props.onViewOptionsClick();
                }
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

      {/*<SelectedEmployee employee={selectedEmployee} />*/}
    </div>
  );
}

export default MMTransListGrid;
