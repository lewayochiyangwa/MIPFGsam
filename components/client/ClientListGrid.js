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
  Scrolling,
  Paging, // ✅ Add Paging component
  Pager, // ✅ Add Pager component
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

function ClientListGrid(props) {
  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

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
    console.log("📋 props.setShowClientsMain exists:", typeof props.setShowClientsMain);
    
    if (props.setShowClientsMain) {
      console.log("✅ Setting ShowClientsMain to true");
      // Close the client list first
      if (props.setShowClientList) {
        props.setShowClientList(false);
      }
      // Then open the create new client view
      props.setShowClientsMain(true);
    } else {
      console.error("❌ setShowClientsMain prop not found!");
    }
  }, [props]);

  const handleEditClient = useCallback((rowData) => {
    console.log("✅ Edit Client clicked for:", rowData);
   
    if (props.setEditingClient) {
      props.setEditingClient(rowData);
    }
    if (props.setShowClientEdit) {
      props.setShowClientEdit(true);
    }
  }, [props]);

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
  }, []);

  const doEditSelected = useCallback(() => {
    const gridInstance = dataGridRef.current?.instance;
    if (selectedRow) {
      handleEditClient(selectedRow);
      return;
    }

    if (selectedEmployee) {
      handleEditClient(selectedEmployee);
      return;
    }

    if (gridInstance && typeof gridInstance.getSelectedRowKeys === "function") {
      const keys = gridInstance.getSelectedRowKeys();
      if (keys && keys.length > 0) {
        gridInstance.byKey(keys[0]).done((rowData) => {
          if (rowData) handleEditClient(rowData);
        });
        return;
      }
    }

    alert("Please select a row before clicking Edit.");
  }, [dataGridRef, selectedRow, selectedEmployee, handleEditClient]);

  const onRowClick = useCallback((e) => {
    if (e.data) {
      console.log("✅ Row clicked:", e.data);
      setSelectedEmployee(e.data);
      if (props.onSelectOrder) {
        props.onSelectOrder(e.data);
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
  }, [props]);

  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];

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
    [handleNewClient, handleEditClient, handleExportToExcel]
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
    [selectedRow, handleNewClient, handleEditClient, handleExportToExcel]
  );

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          filter: props.isApplyFiltersChecked,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.CLIENT.CLIENT_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          let filteredData = response.data.data;

          if (
            props.filters &&
            (props.filters.showActive ||
              props.filters.showRejected ||
              props.filters.fromDate ||
              props.filters.toDate)
          ) {
            filteredData = filteredData.filter((order) => {
              let passesFilter = false;

              const hasStatusFilter =
                props.filters.showActive || props.filters.showRejected;

              if (hasStatusFilter) {
                if (props.filters.showActive && order.active === true) {
                  passesFilter = true;
                }
                if (props.filters.showRejected && order.rejected === true) {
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

          if (props.setShowFilteredClientNum) {
            props.setShowFilteredClientNum(filteredData.length);
          }
        } else {
          console.warn("No data found in response");
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ Error fetching order list:", error);
        setApiData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [props.isApplyFiltersChecked,props.filters.showConfirmed, props.filters.showRejected, props.filters.fromDate, props.filters.toDate]);

  const contextMenuRef = useRef(null);

  return (
    <div className="App" style={{ position: "relative" }}>
      <LoadPanel
        visible={isLoading}
        message="Loading clients..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.4)"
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
        { 
        <Paging 
          defaultPageSize={20}
          enabled={true}
        />}
        
   
        <Pager
          visible={true}
         // allowedPageSizes={[10, 20, 50, 100]}
          displayMode="compact"
          showPageSizeSelector={false}
          showInfo={false}
          showNavigationButtons={false}
        />
        
    
        <Scrolling 
          mode="standard"
        />
        
        <ColumnChooser enabled={true} mode="select" />
        <Column
          dataField="id"
          caption="ID"
          width={60}
          allowHiding={true}
          visible={true}
          allowSorting={true}
        ></Column>
        <Column dataField="counterpartyType" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="clientNo" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="name" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="longName" allowHiding={true} visible={true} width={150}>
          <RequiredRule />
        </Column>
        <Column dataField="identificationType" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="identificationNo" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="vatRegistrationNo" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="custodialGroup" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="dateOfBirth" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="taxStatus" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="withholdingTaxStatus" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="branchID" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="bankID" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="bankAccountNo" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="bankAccountType" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="active" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="creationDate" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="userID" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="corporate" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="physicalAddress" allowHiding={true} visible={true} width={150}>
          <RequiredRule />
        </Column>
        <Column dataField="physicalCity" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="physicalCountry" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="postalAddress" allowHiding={true} visible={true} width={150}>
          <RequiredRule />
        </Column>
        <Column dataField="postalCity" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="postalCountry" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="phoneNo" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="emailAddress" allowHiding={true} visible={true} width={150}>
          <RequiredRule />
        </Column>
        <Column dataField="creditLimit" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="debitLimit" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="actualCredit" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="actualDebit" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="initialedName" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="inceptionDate" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="emailAddress2" allowHiding={true} visible={true} width={150}>
          <RequiredRule />
        </Column>
        <Column dataField="emailStatement" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="bankAccountName" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="username" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="upfrontFee" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="dividendWTax" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="emailAddress3" allowHiding={true} visible={true} width={150}>
          <RequiredRule />
        </Column>
        <Column dataField="incomeTaxNo" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="managedClient" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="bpNumber" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="ledgerFee" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="sendSMS" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column dataField="useGlobalPortfolioModel" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="identificationTypeName" allowHiding={true} visible={true} width={150}>
          <RequiredRule />
        </Column>
        <Column dataField="clientTypeName" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="custodialGroupName" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column dataField="postalCityName" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="postalCountryName" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="physicalCityName" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column dataField="physicalCountryName" allowHiding={true} visible={true} width={100}>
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
              icon="add"
              hint="New"
              onClick={() => {
                console.log("✅ New button clicked from toolbar");
                handleNewClient({});
              }}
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

      <SelectedEmployee employee={selectedEmployee} />
    </div>
  );
}

export default ClientListGrid;