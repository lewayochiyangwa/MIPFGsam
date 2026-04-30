import React, { useCallback, useEffect, useState } from "react";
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
import { Button } from "devextreme-react/button";

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "../grid/App.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";

import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { fetchClientEdit } from "../reduxtuto/clientedit/ClientEditSlice";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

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
  const employee = props.data.data;
  return (
    <div>
      <img
        className="employee-photo"
        alt={employee.Currency}
        src={employee.Photo}
      />
      <p className="employee-notes">{employee.Notes}</p>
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

function ClientSearchGrid(props) {
  const dispatch = useDispatch();
  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);

  const selectEmployee = useCallback((e) => {
    console.log("🔴 selectEmployee called");
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      console.log("✅ Employee selected:", employee);
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      console.log("📋 Props available in ClientSearchGrid:", {
        setEditingClient: typeof props.setEditingClient,
        setShowClientEdit: typeof props.setShowClientEdit,
        setShowClientsMain: typeof props.setShowClientsMain,
        onCloseModal: typeof props.onCloseModal
      });
      const payload = {
        clientID: employee.id,
  
      };
      console.log("🔵 Sending CLIENT_VIEW request with payload:", payload);
      axios

        .post(getApiUrl(API_CONFIG.CLIENT.CLIENT_VIEW), payload, {
          headers: {
            "Content-Type": "application/json",
          },
        })
        .then((response) => {
          console.log("🟢 Endpoint response received:", response.data);
          console.log("📊 Response structure:", {
            hasData: !!response.data.data,
            isArray: Array.isArray(response.data.data),
            length: response.data.data?.length
          });
          // Pass the client data to parent component for editing
          if (response.data.data && response.data.data.length > 0) {
            const clientData = response.data.data[0];
            console.log("🔍 Setting editing client:", clientData);
            
            // Dispatch to Redux store
            dispatch(fetchClientEdit(clientData));
            
            // Call the callback to pass data up the chain
            if (props.onClientDataReceived) {
              console.log("📤 Calling onClientDataReceived callback with:", clientData);
              props.onClientDataReceived(clientData);
            }
            
            // Set the editing client data
            if (props.setEditingClient) {
              console.log("📤 Calling setEditingClient with:", clientData);
              props.setEditingClient(clientData);
              console.log("✅ setEditingClient called successfully");
            } else {
              console.error("❌ setEditingClient prop not available");
              console.error("❌ Available props:", Object.keys(props));
            }
            
            // Show the ClientEdit component
            if (props.setShowClientEdit) {
              console.log("📤 Calling setShowClientEdit(true)");
              props.setShowClientEdit(true);
            } else {
              console.error("❌ setShowClientEdit prop not available");
            }
            
            // Close the ClientsAdd view
            if (props.setShowClientsMain) {
              console.log("📤 Calling setShowClientsMain(false)");
              props.setShowClientsMain(false);
            }
            
            // Close the search modal
            if (props.onCloseModal) {
              console.log("✅ Closing search modal");
              props.onCloseModal();
            }
          }
        })
        .catch((error) => {
          console.error("Error:", error);
        });
    });
  }, [props.setEditingClient, props.setShowClientEdit, props.setShowClientsMain, props.onClientDataReceived, props.onCloseModal]);

  const [apiData, setApiData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ===== POSTMAN TEST PAYLOAD =====
        const accountSearchPayload = {
              searchString: props.inputed,
        client: true,
        counterparty: false,
        agent: false,
        stockbroker: false,
        bank: false,
        transferSecretary: false,
        gratuityEmployer: false,
        propertyManager: false,
        evaluator: false,
        conveyor: false,
        custodian: false,
        
        };
        // Log the payload for debugging/copying to Postman
        console.log(
          "📋 POSTMAN TEST PAYLOAD:",
          JSON.stringify(accountSearchPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.CLIENT.CLIENT_SEARCH),
          accountSearchPayload
        );

        setApiData(response.data.data);
        console.log(response.data.data);
        console.log("====================================");
        console.log(props.inputed);
      } catch (error) {
        console.error(error);
      }
    };

    fetchData().then((r) => console.log(r));
  }, [props.inputed]);

  return gridRowClicked ? (
    <div className="App">
      {console.log("what the fuck" + " " + gridRowClicked)}

      <DataGrid
        id="dataGridCounterSearch"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={true}
        allowColumnReordering={true}
        onSelectionChanged={selectEmployee}
        onExporting={exportGrid}
      >
        <ColumnChooser enabled={true} mode="select" />
         <Column dataField="id"  allowHiding={true}>
          <RequiredRule />
        </Column>
        <Column dataField="name"  allowHiding={true}>
          <RequiredRule />
        </Column>
        <Column dataField="custodialGroupName" allowHiding={true}>
          <RequiredRule />
        </Column>
        <Column dataField="emailAddress" allowHiding={true}>
          <RequiredRule />
        </Column>
        <Column dataField="phoneNo" allowHiding={true}>
          <RequiredRule />
        </Column>
        <Column dataField="phoneNo2" allowHiding={true}>
          <RequiredRule />
        </Column>
        {/* <Column dataField="availableBalance" allowHiding={true}>
          <RequiredRule />
        </Column>
        <Column dataField="City" />
                <Column
                    dataField="Country"
                    groupIndex={0}
                    sortOrder="asc">
                    <RequiredRule />
                </Column>
                <Column dataField="Address" />
                <Column dataField="HomePhone" />
                <Column dataField="PostalCode" visible={false} />*/}
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />

        <Selection mode="single" />

        <Toolbar>
          <Item name="groupPanel" />
          <Item location="after">
            <Button
              text={expanded ? "Collapse All" : "Expand All"}
              width={136}
              onClick={() => setExpanded((prevExpanded) => !prevExpanded)}
            />
          </Item>
          <Item name="addRowButton" showText="always" />
          {/* <Item name="exportButton" />*/}
          <Item name="columnChooserButton" />
          <Item name="searchPanel" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>

      <SelectedEmployee employee={selectedEmployee} />
    </div>
  ) : null;
}

export default ClientSearchGrid;
