import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";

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

// ✅ Fixed: Import ContextMenu from its own module
import ContextMenu from "devextreme-react/context-menu";

import { Button } from "devextreme-react/button";

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./RiskAccountsGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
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

function RiskAccountsGrid(props) {
  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);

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

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

  const handleNewClient = useCallback((rowData) => {
    console.log("✅ New Client clicked for:", rowData);
    // TODO: Implement actual create logic
  }, []);

  const handleEditClient = useCallback((rowData) => {
    console.log("✅ Edit Client clicked for:", rowData);
    // Set the client data in parent component (App2)
    if (props.setEditingClient) {
      props.setEditingClient(rowData);
    }
    // Open the ClientEdit component
    if (props.setShowClientEdit) {
      props.setShowClientEdit(true);
    }
  }, [props]);

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
    // TODO: Implement actual export logic
  }, []);

  // Attempt to determine the currently selected row and invoke edit
  const doEditSelected = useCallback(() => {
    const gridInstance = dataGridRef.current?.instance;
    // Prefer the explicitly-right-clicked selectedRow
    if (selectedRow) {
      handleEditClient(selectedRow);
      return;
    }

    // Then prefer the last single-click selectedEmployee
    if (selectedEmployee) {
      handleEditClient(selectedEmployee);
      return;
    }

    // Finally, try to query the grid for selected keys
    if (gridInstance && typeof gridInstance.getSelectedRowKeys === "function") {
      const keys = gridInstance.getSelectedRowKeys();
      if (keys && keys.length > 0) {
        // fetch the full row by key
        gridInstance.byKey(keys[0]).done((rowData) => {
          if (rowData) handleEditClient(rowData);
        });
        return;
      }
    }

    // Nothing selected
    // eslint-disable-next-line no-alert
    alert("Please select a row before clicking Edit.");
  }, [dataGridRef, selectedRow, selectedEmployee, handleEditClient]);

  const onRowClick = useCallback((e) => {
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
  }, [props]);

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
            text: "New Client",
            icon: "plus",
            onClick: () => handleNewClient(e.row.data),
          },
          {
            text: "Edit Client",
            icon: "forward",
            onClick: () => handleEditClient(e.row.data),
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
      handleNewClient,
      handleEditClient,
      handleExportToExcel,
    ]
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Client":
            handleNewClient(selectedRow);
            break;
          case "Edit Client":
            handleEditClient(selectedRow);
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
      handleNewClient,
      handleEditClient,
      handleExportToExcel,
    ]
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const orderListPayload = {
          CounterpartyID: props.counterpartyId,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.CLIENT.CLIENT_RISK_ACCOUNTS),
          orderListPayload
        );

        if (response.data && response.data.data) {
          let filteredData = response.data.data;

          // Apply filters if any are selected
          if (
            props.filters &&
            (props.filters.showActive ||
              props.filters.showRejected ||
           
              props.filters.fromDate ||
              props.filters.toDate)
          ) {
            filteredData = filteredData.filter((order) => {
              let passesFilter = false;

              // Status-based filters (OR logic)
              const hasStatusFilter =
                props.filters.showActive ||
                props.filters.showRejected 
              

              if (hasStatusFilter) {
                // If showing confirmed orders and this is confirmed
                if (props.filters.showActive && order.active === true) {
                  passesFilter = true;
                }
                // If showing rejected orders and this is rejected
                if (props.filters.showRejected && order.rejected === true) {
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
        //  console.log("✅ Order List Data:", filteredData);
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
        style={{ fontSize: '12px' }}
      >
        <ColumnChooser enabled={true} mode="select" />
        <Column
  dataField="id"
  caption="ID"
  width={60}
  allowHiding={true}
  visible={true}
  allowSorting={true}
></Column>

<Column
  dataField="id"
  caption="ID"
  width={60}
  allowHiding={true}
  visible={true}
  allowSorting={true}
></Column>
<Column
  dataField="accountNo" // Matches "accountNo"
  caption="Account No"
  allowHiding={true}
  visible={true}
  width={100}
>
  <RequiredRule />
</Column>
<Column
  dataField="accountName" // Matches "accountName"
  caption="Account Name"
  allowHiding={true}
  visible={true}
  width={200}
>
  <RequiredRule />
</Column>
<Column
  dataField="accountTypeName" // Matches "accountTypeName"
  caption="Type"
  allowHiding={true}
  visible={true}
  width={100}
>
  <RequiredRule />
</Column>
<Column
  dataField="counterpartyTypeName" // Matches "counterpartyTypeName"
  caption="Counterparty"
  allowHiding={true}
  visible={true}
  width={150}
>
  <RequiredRule />
</Column>
<Column
  dataField="custodialGroupName" // Matches "custodialGroupName"
  caption="Custodial Group"
  allowHiding={true}
  visible={true}
  width={150}
>
  <RequiredRule />
</Column>
<Column
  dataField="currCode" // Matches "currCode"
  caption="Currency"
  allowHiding={true}
  visible={true}
  width={80}
>
  <RequiredRule />
</Column>
<Column
  dataField="actualBalance" // Matches "actualBalance"
  caption="Actual Balance"
  dataType="number"
  format="currency"
  allowHiding={true}
  visible={true}
  width={120}
>
  <RequiredRule />
</Column>
<Column
  dataField="availableBalance" // Matches "availableBalance"
  caption="Available Balance"
  dataType="number"
  format="currency"
  allowHiding={true}
  visible={true}
  width={120}
>
  <RequiredRule />
</Column>
<Column
  dataField="active" // Matches "active"
  caption="Active"
  dataType="boolean"
  allowHiding={true}
  visible={true}
  width={80}
>
  <RequiredRule />
</Column>
<Column
  dataField="blocked" // Matches "blocked"
  caption="Blocked"
  dataType="boolean"
  allowHiding={true}
  visible={true}
  width={80}
>
  <RequiredRule />
</Column>
<Column
  dataField="creationDate" // Matches "creationDate"
  caption="Creation Date"
  dataType="datetime"
  format="shortDate"
  allowHiding={true}
  visible={true}
  width={120}
>
  <RequiredRule />
</Column>
<Column
  dataField="username" // Matches "username"
  caption="User"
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
              icon="refresh"
              hint="Refresh"
              onClick={() => console.log('Refresh clicked')}
            />
          </Item>
           <Item location="before">
            <Button
              icon="add"
              hint="New"
              onClick={() => console.log('New clicked')}
            />
          </Item>
         
          <Item location="before">
            <Button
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
            text="View Options"
              icon="doc"
              hint="View Options"
              onClick={() => {
                console.log('View Options clicked');
                if (props.onViewOptionsClick) {
                  props.onViewOptionsClick();
                }
              }}
            />
          </Item>
          <Item name="addRowButton" showText="always" location="before"/>
          <Item name="columnChooserButton" location="before"/>
          <Item name="searchPanel" location="before"/>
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
    </div>
  );
}

export default RiskAccountsGrid;
