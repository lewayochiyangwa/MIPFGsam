// MMViewClientTransGrid.js
import React, { useCallback, useEffect, useRef, useState } from "react";
import "devextreme/dist/css/dx.light.css";

import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  RequiredRule,
  FilterRow,
  SearchPanel,
  Selection,
  Toolbar,
  Item,
  MasterDetail,
  Export,
} from "devextreme-react/data-grid";

import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import { useSelector } from "react-redux";
import axios from "axios";

import { CheckCircle2, XCircle } from "lucide-react";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const exportFormats = ["xlsx", "pdf"];

/* ------------------------------------------------------------------ */
/*  Helper components (unchanged)                                     */
/* ------------------------------------------------------------------ */
function StatusCell(props) {
  const { confirmed, rejected } = props.data;
  if (confirmed) {
    return (
      <div style={{ display: "flex", justifyContent: "center" }}>
        <CheckCircle2 size={20} color="green" />
      </div>
    );
  }
  if (rejected) {
    return (
      <div style={{ display: "flex", justifyContent: "center" }}>
        <XCircle size={20} color="red" />
      </div>
    );
  }
  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <span style={{ fontSize: "12px", color: "#999" }}>-</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Export helpers                                                    */
/* ------------------------------------------------------------------ */
function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Transactions");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer]), "Transactions.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("Transactions.pdf");
    });
  }
}


function EQPerfomanceListGrid(props) {

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const dataGridRef = useRef(null);
  const contextMenuRef = useRef(null);
  const [expanded, setExpanded] = useState(true);

   const counterpartyAcc = useSelector((state) => state.counterpartyAcc.data);
   console.log("🔍 Counterparty Account from Redux:", counterpartyAcc);


  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const payload = {
          counterpartyID: counterpartyAcc.counterpartyID || 0,
          startDate: props.fromDate ? props.fromDate.toISOString() : new Date().toISOString(),
          endDate:props.endDate ? props.endDate.toISOString() : new Date().toISOString(),
          multiple:true,
        };

        console.log("📋 Fetching transactions with payload:", payload);

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES_PORTFOLIO.EQModifiedDietzReturn),
          payload,
          { headers: { "Content-Type": "application/json" } }
        );

        if (response.data && response.data.status === "Ok" && Array.isArray(response.data.data)) {
          console.log("✅ Transactions fetched:", response.data.data);
          setApiData(response.data.data);
        } else {
          console.warn("Unexpected response format", response.data);
          setApiData([]);
        }
      } catch (err) {
        console.error("Failed to fetch transactions:", err);
        setApiData([]);
      }
    };

    fetchTransactions();
  }, [props.selectedAccountId, props.fromDate, props.toDate, props.filters]); // Re-fetch when these change

  // ----------------------------------------------------------------
  //  Context-menu actions (you can replace alerts with real logic)
  // ----------------------------------------------------------------
  const handleNewOrder = useCallback((row) => {
    alert(`New Order for ${row.accountName}`);
  }, []);

  const handleGoToPlacement = useCallback((row) => {
    alert(`Go To Placement for ${row.accountName}`);
  }, []);

  const handleConfirm = useCallback((row) => {
    alert(`Confirm transaction #${row.id}`);
  }, []);

  const handleUnConfirm = useCallback((row) => {
    alert(`Un-confirm transaction #${row.id}`);
  }, []);

  const handleReject = useCallback((row) => {
    alert(`Reject transaction #${row.id}`);
  }, []);

  const handleUnReject = useCallback((row) => {
    alert(`Un-reject transaction #${row.id}`);
  }, []);

  const handleExportToExcel = useCallback((row) => {
    alert(`Export transaction #${row.id} to Excel`);
  }, []);

  // ----------------------------------------------------------------
  //  Right-click → context menu
  // ----------------------------------------------------------------
  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];
      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;
        const isConfirmed = data.confirmed === true;
        const isRejected = data.rejected === true;

        e.items.push(
          { text: "New Order", icon: "plus", onClick: () => handleNewOrder(data) },
          { text: "Go To Placement", icon: "forward", onClick: () => handleGoToPlacement(data) },
          { text: "Confirm", icon: "check", onClick: () => handleConfirm(data), disabled: isConfirmed },
          { text: "Un Confirm Order", icon: "undo", onClick: () => handleUnConfirm(data) },
          { text: "Reject Order", icon: "close", onClick: () => handleReject(data),Snackbar: true, disabled: isRejected },
          { text: "Un Reject Order", icon: "redo", onClick: () => handleUnReject(data) },
          { text: "Export to Excel", icon: "export", onClick: () => handleExportToExcel(data) }
        );

        setSelectedRow(data);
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

  // ----------------------------------------------------------------
  //  Master-detail 
  // ----------------------------------------------------------------
  function DetailSection({ data }) {
    const d = data.data;
    return (
      <div style={{ padding: "8px", backgroundColor: "#f9f9f9", fontSize: "12px" }}>
        <strong>Instruction:</strong> {d.instruction || "-"} <br />
        <strong>Balancing Account:</strong> {d.balanceAccountName} ({d.balancingAccountNo}) <br />
        <strong>Deal Type:</strong> {d.dealTypeName || "-"} <br />
        <strong>Start – End:</strong> {d.startDate} → {d.endDate}
      </div>
    );
  }

  return (
    <div style={{ padding: "10px" }}>
      <DataGrid
        ref={dataGridRef}
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={true}
        allowColumnReordering={true}
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        showBorders={true}
        height="calc(100vh - 200px)" 
      >
        {/* ---------- Core features ---------- */}
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />
        <Export enabled={true} formats={exportFormats} />

        {/* ---------- Toolbar ---------- */}
        <Toolbar visible={false}>
          <Item name="searchPanel" />
          <Item location="after">
            <Button
              text={expanded ? "Collapse All" : "Expand All"}
              onClick={() => setExpanded((v) => !v)}
            />
          </Item>
          <Item name="columnChooserButton" />
        </Toolbar>

       
    <Column dataField="id" caption="ID" width={80} />
<Column dataField="startDate" caption="Start Date" width={160} />
<Column dataField="endDate" caption="End Date" width={160} />
<Column dataField="startPortfolio" caption="Start Portfolio" width={130} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="endPortfolio" caption="End Portfolio" width={130} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="startEQPortfolio" caption="Start EQ Portfolio" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="endEQPortfolio" caption="End EQ Portfolio" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="startMMPortfolio" caption="Start MM Portfolio" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="endMMPortfolio" caption="End MM Portfolio" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="startUTPortfolio" caption="Start UT Portfolio" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="endUTPortfolio" caption="End UT Portfolio" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="startPRPortfolio" caption="Start PR Portfolio" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="endPRPortfolio" caption="End PR Portfolio" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="startBondPortfolio" caption="Start Bond Portfolio" width={160} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="endBondPortfolio" caption="End Bond Portfolio" width={160} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="contributions" caption="Contributions" width={130} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="weightedContributions" caption="Weighted Contributions" width={170} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="return" caption="Return" width={110} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="cumulativeReturn" caption="Cumulative Return" width={150} format={{ type: "fixedPoint", precision: 2 }} />
<Column dataField="totalReturn" caption="Total Return" width={130} format={{ type: "fixedPoint", precision: 2 }} />

        {/* ---------- Master-detail (optional) ---------- */}
        <MasterDetail enabled={true} component={DetailSection} />

      </DataGrid>

      {/* ---------- Context Menu ---------- */}
      <ContextMenu
        ref={contextMenuRef}
        target="#dataGridCounterSearch"
        showEvent="none"
        hideOnOutsideClick={true}
        onItemClick={(e) => {
          // The click handler is already wired inside onContextMenuPreparing
        }}
      />
    </div>
  );
}

export default EQPerfomanceListGrid;