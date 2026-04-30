import React, { useCallback, useEffect, useRef, useState } from "react";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid, Column, ColumnChooser, ColumnFixing,
  FilterRow, SearchPanel, Selection, MasterDetail,
  Toolbar, Item, Export,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import ContextMenu from "devextreme-react/context-menu";
import { CheckCircle2, XCircle, CreditCard, BriefcaseBusiness, RefreshCcw, CircleSlashedIcon } from "lucide-react";
import { FaChessKing, FaPlusCircle, FaStopCircle } from "react-icons/fa";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "./BondsListGrid.css";

const exportFormats = ["xlsx", "pdf"];

/* ── Status icon cell ─────────────────────────────────────────────────── */
function StatusCell({ data }) {
  const s = { display:"flex", alignItems:"center", justifyContent:"center" };
  if (data.status === 3)
    return <div style={s}><BriefcaseBusiness size={20} color="brown" /></div>;
  if (data.status ===1)
    return <div style={s}><CheckCircle2 size={18} color="green" /></div>;
  if (data.rejected)
    return <div style={s}><XCircle size={18} color="red" /></div>;
  if (data.status===-2)
    return <div style={s}><CircleSlashedIcon size={18} color="red" /></div>;

  return <div style={s}><span style={{ fontSize:12, color:"#999" }}>–</span></div>;
}

/* ── Allocation sub-grid rendered inside MasterDetail ─────────────────── */
function AllocationDetail({ data }) {
  const deal = data.data;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!deal?.id) return;
    setLoading(true);
    axios
      .post(getApiUrl(API_CONFIG.BONDS.DEAL_ALLOCATION_LIST), { bondDealID: deal.id, filter: false })
      .then((r) => setRows(r.data?.data || []))
      .catch((e) => console.error("Bond allocation fetch failed:", e))
      .finally(() => setLoading(false));
  }, [deal?.id]);

  return (
    <div style={{ padding:"8px 4px" }}>
      <LoadPanel visible={loading} message="Loading allocations…" showIndicator showPane shading shadingColor="rgba(0,0,0,0.3)" />
      <DataGrid dataSource={rows} keyExpr="id" showBorders height={220} style={{ fontSize:11 }}
        noDataText={loading ? "Loading…" : "No allocations"}>
        <FilterRow visible />
         <Column dataField="counterpartyName" caption="Counterparty" minWidth={160} />
        <Column dataField="dealNo"           caption="Deal No"     width={100} />
        <Column dataField="accountNo"        caption="Account No"  width={120} />
       
        <Column dataField="faceValue"        caption="Face Value"  width={110} />
        <Column dataField="price"            caption="Price"       width={100} />
        <Column dataField="totalPrice"       caption="Total Price" width={110} />
        <Column dataField="valueDate"        caption="Value Date"  width={110} />
        <Column dataField="settlementDate"   caption="Settled Date" width={110} />
        <Column dataField="confirmed"        caption="Conf."       width={60}  />
        <Column dataField="settled"          caption="Settled"     width={60}  />
        <Column dataField="terminated"       caption="Term."       width={60}  />
        <Column dataField="currCode"         caption="CCY"         width={60}  />
        <Column dataField="dealTypeName"     caption="Type"        width={90}  />
        <Column dataField="terminationComment" caption="Term. Comment" minWidth={140} />
        <Column dataField="penaltyFee"       caption="Penalty Fee" width={100} />
        <Column dataField="matAccruedInterest" caption="Mat. Interest" width={110} />
      </DataGrid>
    </div>
  );
}

function exportGrid(e) {
  if (e.format === "xlsx") {
    const wb = new Workbook();
    const ws = wb.addWorksheet("Bonds");
    exportDataGrid({ worksheet: ws, component: e.component }).then(() =>
      wb.xlsx.writeBuffer().then((buf) =>
        saveAs(new Blob([buf], { type: "application/octet-stream" }), "Bonds.xlsx")
      )
    );
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() =>
      doc.save("Bonds.pdf")
    );
  }
}

/* ── Main grid ────────────────────────────────────────────────────────── */
function BondsListGrid({ onSelectDeal, filters }) {
  const [apiData, setApiData]   = useState([]);
  const [rawData, setRawData]   = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const dataGridRef  = useRef(null);
  const contextMenuRef = useRef(null);

  /* fetch ---------------------------------------------------------------- */
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await axios.post(getApiUrl(API_CONFIG.BONDS.DEAL_LIST), { filter: filters?.showFilters ?? false });
      const data = res.data?.data || [];
      setRawData(data);
      setApiData(data);
    } catch (e) {
      console.error("Bond deal list fetch failed:", e);
      setRawData([]); setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [filters?.showFilters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* client-side filtering ------------------------------------------------ */
  useEffect(() => {
    if (!rawData.length) return;
    const f = filters || {};
    const hasFilter = f.showConfirmed || f.showRejected || f.showTerminated || f.fromDate || f.toDate;
    if (!hasFilter) { setApiData(rawData); return; }
    setIsFiltering(true);
    setTimeout(() => {
      const filtered = rawData.filter((d) => {
        let ok = false;
        if (f.showConfirmed && d.confirmed)   ok = true;
        if (f.showRejected  && d.rejected)    ok = true;
        if (f.showTerminated && d.terminated) ok = true;
        if (!f.showConfirmed && !f.showRejected && !f.showTerminated) ok = true;
        if (ok && f.fromDate) {
          const dt = new Date(d.creationDate);
          const from = new Date(f.fromDate); from.setHours(0,0,0,0);
          if (dt < from) ok = false;
        }
        if (ok && f.toDate) {
          const dt = new Date(d.creationDate);
          const to = new Date(f.toDate); to.setHours(23,59,59,999);
          if (dt > to) ok = false;
        }
        return ok;
      });
      setApiData(filtered);
      setIsFiltering(false);
    }, 100);
  }, [filters, rawData]);

  /* row select ----------------------------------------------------------- */
  const onSelectionChanged = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((row) => {
      setSelectedRow(row);
      onSelectDeal?.(row);
    });
  }, [onSelectDeal]);

  const onRowClick = useCallback((e) => {
    if (e.event?.button === 2 && e.data) {
      setSelectedRow(e.data);
      dataGridRef.current?.instance?.selectRowsByIndexes([e.rowIndex]);
      contextMenuRef.current?.instance?.show({ x: e.event.pageX, y: e.event.pageY });
    }
  }, []);

  /* context menu --------------------------------------------------------- */
  const onContextMenuPreparing = useCallback((e) => {
    if (!e.items) e.items = [];
    if (e.row?.rowType !== "data") return;
    const d = e.row.data;
    e.items.push(
      { text: "Confirm Deal",              disabled: d.confirmed || d.rejected },
      { text: "Un-confirm Deal",           disabled: !(d.confirmed && !d.settled) },
      { text: "Reject Deal",               disabled: d.confirmed || d.rejected },
      { text: "Un-reject Deal",            disabled: !(d.rejected && !d.terminated) },
      { text: "Settle Deal",               disabled: !(d.confirmed && !d.settled) },
      { text: "Un-settle Deal",            disabled: !(d.settled && !d.settlementConfirmed) },
      { text: "Confirm Settlement",        disabled: !(d.settled && !d.settlementConfirmed) },
      { text: "Un-confirm Settlement",     disabled: !(d.settled && d.settlementConfirmed && !d.terminated) },
      { text: "Terminate Deal",            disabled: d.terminated || d.rejected },
      { text: "Export to Excel", icon: "export" }
    );
    setSelectedRow(d);
  }, []);

  return (
    <div style={{ position:"relative" }}>
      <LoadPanel visible={isLoading}   message="Loading bonds…"       showIndicator showPane shading shadingColor="rgba(0,0,0,0.5)" />
      <LoadPanel visible={isFiltering} message="Applying filters…"    showIndicator showPane shading shadingColor="rgba(33,150,243,0.2)" height={80} />

      <DataGrid
        ref={dataGridRef}
        id="bondsDataGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing
        allowColumnReordering
        columnAutoWidth={false}
        hoverStateEnabled
        rowAlternationEnabled
        onSelectionChanged={onSelectionChanged}
        onRowClick={onRowClick}
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize:12 }}
        height="calc(100vh - 200px)"
      >
        <ColumnChooser enabled mode="select" />
        <ColumnFixing enabled />
        <FilterRow visible />
        <SearchPanel visible />
        <Selection mode="single" />
        <Export enabled formats={exportFormats} />

        <Toolbar>
          <Item location="before">
            <Button className="refresh-button" icon="refresh" hint="Refresh" onClick={fetchData} />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" />
          <Item name="exportButton" />
        </Toolbar>

        {/* Status */}
        <Column dataField="confirmed" caption="Status" width={44} cellRender={StatusCell} allowSorting={false} allowHiding />

        {/* Identity */}
        <Column dataField="id"      visible={false} allowHiding />
        <Column dataField="counterpartyName"      caption="Counterparty Name"       minWidth={180} allowHiding />
        <Column dataField="creationDate"   caption="Created"       width={130} allowHiding />
        <Column dataField="confirmed"   caption="Confirmed"       width={130} allowHiding />
        <Column dataField="confirmedDate"   caption="Confirmed Date"       width={130} allowHiding />

          
        <Column dataField="rejected"            caption="rejected"   width={72} allowHiding />
        <Column dataField="rejectedBy"            caption="rejectedBy"   width={72} allowHiding />
        <Column dataField="rejectedDate"            caption="rejectedDate"   width={72} allowHiding />

     
        <Column dataField="accountNo"        caption="Account No"   width={120} allowHiding />
        <Column dataField="instrumentID"        caption="Instrument ID"   width={120} allowHiding />

        <Column dataField="counterpartyName" caption="Counterparty" minWidth={160} allowHiding />
       {/* <Column dataField="dealNo"  caption="Deal No"    width={100} allowHiding />
        <Column dataField="orderNo" caption="Order No"   width={100} allowHiding />*/}

        {/* Bond */}
       
       {/* <Column dataField="bondShortName" caption="Short Name"      width={120} allowHiding />
        <Column dataField="issuer"        caption="Issuer"          minWidth={150} allowHiding />
        <Column dataField="instrumentTypeName" caption="Instrument" width={130} allowHiding />
        <Column dataField="dealTypeName"       caption="Deal Type"  width={100} allowHiding />*/}

        {/* Financials */}
       {/*} <Column dataField="faceValue"   caption="Face Value"   width={110} format={{ type:"fixedPoint", precision:2 }} allowHiding />
        <Column dataField="price"       caption="Price"        width={110} format={{ type:"fixedPoint", precision:2 }} allowHiding />
        <Column dataField="totalPrice"  caption="Total Price"  width={110} format={{ type:"fixedPoint", precision:2 }} allowHiding />
        <Column dataField="tax"         caption="Tax"          width={90}  format={{ type:"fixedPoint", precision:2 }} allowHiding />
        <Column dataField="vat"         caption="VAT"          width={90}  format={{ type:"fixedPoint", precision:2 }} allowHiding />
        <Column dataField="witholdingTax"   caption="WHT"      width={80}  format={{ type:"fixedPoint", precision:2 }} allowHiding />
        <Column dataField="commission"      caption="Commission" width={100} format={{ type:"fixedPoint", precision:2 }} allowHiding />
        <Column dataField="handlingFee"     caption="Handling Fee" width={100} format={{ type:"fixedPoint", precision:2 }} allowHiding />
        <Column dataField="instrumentLimit" caption="Inst. Limit"  width={110} format={{ type:"fixedPoint", precision:2 }} allowHiding />*/}

        {/* Dates */}
        {/*<Column dataField="valueDate"      caption="Value Date"    width={110} allowHiding />
        <Column dataField="settlementDate" caption="Settled Date"  width={110} allowHiding />*/}
    

        {/* Status flags */}
       
        {/*<Column dataField="settled"             caption="Settled"    width={66} allowHiding />
        <Column dataField="settlementConfirmed" caption="Sett. Conf" width={80} allowHiding />
        <Column dataField="terminated"          caption="Terminated" width={80} allowHiding />
        <Column dataField="prescribed"          caption="Prescribed" width={80} allowHiding />*/}

        {/* Other */}
       {/* <Column dataField="currCode"     caption="CCY"    width={60} allowHiding />
        <Column dataField="paymentTypeName" caption="Pay Type" width={90} allowHiding />
        <Column dataField="userName"     caption="User"   width={100} allowHiding />
        <Column dataField="summary"      caption="Summary" minWidth={200} allowHiding />*/}

        <MasterDetail enabled component={AllocationDetail} />
      </DataGrid>

      <ContextMenu
        ref={contextMenuRef}
        target="#bondsDataGrid"
        showEvent="none"
        hideOnOutsideClick
      />
    </div>
  );
}

export default BondsListGrid;
