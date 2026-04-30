import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid, Column, ColumnChooser, ColumnFixing,
  FilterRow, SearchPanel, Selection, MasterDetail, Scrolling,
  Toolbar, Item, Export,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import ContextMenu from "devextreme-react/context-menu";
import { CheckCircle2, XCircle, AlertTriangle, CircleSlash } from "lucide-react";
import { FaChessKing } from "react-icons/fa";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const exportFormats = ["xlsx", "pdf"];

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      display: "flex", alignItems: "center", justifyContent: "center",
      backgroundColor: "rgba(0,0,0,0.45)",
    }}>
      <div style={{
        background: "#fff", borderRadius: 8, padding: "28px 32px",
        minWidth: 320, maxWidth: 420, boxShadow: "0 8px 32px rgba(0,0,0,0.22)",
        textAlign: "center",
      }}>
        <p style={{ fontSize: 14, color: "#333", marginBottom: 24 }}>{message}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
          <button
            onClick={onConfirm}
            style={{
              padding: "7px 28px", background: "#2a5298", color: "#fff",
              border: "none", borderRadius: 5, fontSize: 13, cursor: "pointer",
            }}
          >Yes</button>
          <button
            onClick={onCancel}
            style={{
              padding: "7px 28px", background: "#e5e7eb", color: "#333",
              border: "none", borderRadius: 5, fontSize: 13, cursor: "pointer",
            }}
          >No</button>
        </div>
      </div>
    </div>
  );
}

const fmtNum = (v, dp = 2) => (v != null ? Number(v).toFixed(dp) : "—");

function StatusCell({ data }) {
  const s = { display: "flex", alignItems: "center", justifyContent: "center" };
  if (data.status === 10)
    return <div style={s}><FaChessKing size={20} color="yellow" /></div>;
  if (data.status === -2)
    return <div style={s}><CircleSlash size={20} color="red" /></div>;
  if (data.status === -1)
    return <div style={s}><AlertTriangle size={20} color="orange" /></div>;
  if (data.status === 0)
    return <div style={s}><CheckCircle2 size={20} color="green" /></div>;
  if (data.matured)
    return <div style={s}><CheckCircle2 size={18} color="gray" /></div>;
  if (data.prescribed)
    return <div style={s}><XCircle size={18} color="orange" /></div>;
  return <div style={s}><span style={{ fontSize: 12, color: "#999" }}>–</span></div>;
}

function DetailSection(props) {
  const order = props.data.data;
  return (
    <div style={{ padding: "5px", margin: "0", backgroundColor: "#f9f9f9" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}>
        <div>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>{order.name}</strong>
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Value Date:</strong> {order.valueDate}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Tenor:</strong> {order.tenor}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Value:</strong> {order.value} {order.currCode}
          </p>
        </div>
      </div>
    </div>
  );
}

function exportGrid(e) {
  if (e.format === "xlsx") {
    const wb = new Workbook();
    const ws = wb.addWorksheet("Issued Bonds");
    exportDataGrid({ worksheet: ws, component: e.component }).then(() =>
      wb.xlsx.writeBuffer().then((buf) =>
        saveAs(new Blob([buf], { type: "application/octet-stream" }), "IssuedBonds.xlsx")
      )
    );
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() =>
      doc.save("IssuedBonds.pdf")
    );
  }
}

const M_HDR = { background: "#e8e8e8", padding: "4px 10px", fontWeight: 700, fontSize: 12, color: "#333", borderLeft: "3px solid #aaa", marginBottom: 4 };
const M_ROW = { display: "flex", alignItems: "center", gap: 8, padding: "3px 10px" };
const M_ROW2 = { display: "flex", alignItems: "center", gap: 12, padding: "3px 10px" };
const M_LBL = { fontSize: 11, color: "#555", width: 88, flexShrink: 0 };
const M_INP = { border: "1px solid #bbb", borderRadius: 2, padding: "3px 6px", fontSize: 12, outline: "none" };
const M_SEL = { border: "1px solid #bbb", borderRadius: 2, padding: "3px 4px", fontSize: 12, outline: "none" };
const today = () => new Date().toISOString().split("T")[0];

function NewBondModal({ onClose, onSaved }) {
  const clientParams = useSelector((state) => state.clientparams);
  const bondTypes      = clientParams?.data?.MMBondType             || [];
  const yearLengths    = clientParams?.data?.MMBondYearLength        || [];
  const accrualTypes   = clientParams?.data?.MMBondCouponAccrualType || [];
  const currencies     = clientParams?.data?.Currency               || [];
  const periodTypes    = clientParams?.data?.PeriodType             || [];

  const [form, setForm] = React.useState({
    name: "", shortName: "", yearLength: "", issuer: "", bondType: "", currencyID: "",
    value: "", valueDate: today(), maturityDate: "", tenor: "", prescribed: false,
    accrualType: "", couponRate: "", periodLength: "", periodType: "", couponStartDate: today(),
    shortFirstPeriod: false,
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  React.useEffect(() => {
    if (form.valueDate && form.maturityDate) {
      const diff = Math.round((new Date(form.maturityDate) - new Date(form.valueDate)) / 86400000);
      if (diff > 0) setForm(f => ({ ...f, tenor: diff }));
    }
  }, [form.valueDate, form.maturityDate]);

  const [saving, setSaving] = React.useState(false);
  const toISO = (d) => d ? new Date(d).toISOString() : null;

  const handleSave = () => {
    setSaving(true);
    axios.post(getApiUrl(API_CONFIG.BONDS.BOND_CREATE), {
      name:                 form.name,
      shortName:            form.shortName,
      issuer:               form.issuer,
      bondType:             Number(form.bondType)      || 0,
      couponAccrualType:    Number(form.accrualType)   || 0,
      couponPeriodType:     Number(form.periodType)    || 0,
      couponPeriodLength:   Number(form.periodLength)  || 0,
      couponRate:           Number(form.couponRate)    || 0,
      yieldRate:            0,
      shortFirstCouponPeriod: form.shortFirstPeriod,
      couponPaymentPeriod:  0,
      value:                Number(form.value)         || 0,
      currencyID:           Number(form.currencyID)    || 0,
      issuedUnits:          0,
      tradeUnits:           0,
      valueDate:            toISO(form.valueDate),
      maturityDate:         toISO(form.maturityDate),
      prescribed:           form.prescribed,
      active:               true,
      bondYearLength:       Number(form.yearLength)    || 0,
      couponStartDate:      toISO(form.couponStartDate),
    })
      .then(() => { onSaved?.(); onClose(); })
      .catch((e) => console.error("Create bond failed:", e))
      .finally(() => setSaving(false));
  };

  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.45)" }}>
      <div style={{ background: "#f0f0f0", width: 490, borderRadius: 4, boxShadow: "0 8px 32px rgba(0,0,0,0.3)", overflow: "hidden" }}>

        {/* Title bar */}
        <div style={{ background: "#2a5298", color: "#fff", padding: "6px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Bond</span>
          <button onClick={onClose} style={{ background: "#c0392b", border: "none", color: "#fff", width: 20, height: 20, cursor: "pointer", borderRadius: 2, fontSize: 12, lineHeight: 1 }}>✕</button>
        </div>

        <div style={{ padding: "8px 0 4px", maxHeight: "80vh", overflowY: "auto" }}>

          {/* ── Bond Details ── */}
          <div style={M_HDR}>Bond Details</div>

          <div style={M_ROW}>
            <span style={M_LBL}>Name</span>
            <input style={{ ...M_INP, flex: 1 }} value={form.name} onChange={e => set("name", e.target.value)} />
          </div>

          <div style={M_ROW2}>
            <div style={M_ROW}>
              <span style={M_LBL}>Short Name</span>
              <input style={{ ...M_INP, width: 80 }} value={form.shortName} onChange={e => set("shortName", e.target.value)} />
            </div>
            <div style={M_ROW}>
              <span style={{ ...M_LBL, width: 100 }}>Bond Year Length</span>
              <select style={{ ...M_SEL, width: 70 }} value={form.yearLength} onChange={e => set("yearLength", e.target.value)}>
                <option value="">—</option>
                {yearLengths.map(y => <option key={y.type} value={y.name}>{y.name}</option>)}
              </select>
            </div>
          </div>

          <div style={M_ROW}>
            <span style={M_LBL}>Issuer</span>
            <input style={{ ...M_INP, flex: 1 }} value={form.issuer} onChange={e => set("issuer", e.target.value)} />
          </div>

          <div style={M_ROW2}>
            <div style={M_ROW}>
              <span style={M_LBL}>Bond Type</span>
              <select style={{ ...M_SEL, width: 130 }} value={form.bondType} onChange={e => set("bondType", e.target.value)}>
                <option value="">—</option>
                {bondTypes.map(b => <option key={b.type} value={b.type}>{b.name}</option>)}
              </select>
            </div>
            <div style={M_ROW}>
              <span style={{ ...M_LBL, width: 60 }}>Currency</span>
              <select style={{ ...M_SEL, width: 90 }} value={form.currencyID} onChange={e => set("currencyID", e.target.value)}>
                <option value="">—</option>
                {currencies.map(c => <option key={c.id} value={c.id}>{c.reason}</option>)}
              </select>
            </div>
          </div>

          {/* ── Trade Details ── */}
          <div style={{ ...M_HDR, marginTop: 8 }}>Trade Details</div>

          <div style={M_ROW}>
            <span style={M_LBL}>Value</span>
            <input type="number" step="0.01" style={{ ...M_INP, width: 170 }} value={form.value} onChange={e => set("value", e.target.value)} />
          </div>

          <div style={M_ROW}>
            <span style={M_LBL}>Value Date</span>
            <input type="date" style={{ ...M_INP, width: 160 }} value={form.valueDate} onChange={e => set("valueDate", e.target.value)} />
          </div>

          <div style={M_ROW2}>
            <div style={M_ROW}>
              <span style={M_LBL}>Maturity Date</span>
              <input
                type="date"
                min={form.valueDate ? (() => { const d = new Date(form.valueDate); d.setDate(d.getDate() + 1); return d.toISOString().split("T")[0]; })() : undefined}
                style={{ ...M_INP, width: 140 }}
                value={form.maturityDate}
                onChange={e => set("maturityDate", e.target.value)}
              />
            </div>
            <div style={M_ROW}>
              <span style={{ ...M_LBL, width: 38 }}>Tenor</span>
              <input type="number" style={{ ...M_INP, width: 70 }} value={form.tenor} onChange={e => set("tenor", e.target.value)} />
            </div>
          </div>

          <div style={{ ...M_ROW, paddingLeft: 18 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
              <input type="checkbox" checked={form.prescribed} onChange={e => set("prescribed", e.target.checked)} />
              Prescribed
            </label>
          </div>

          {/* ── Coupon Details ── */}
          <div style={{ ...M_HDR, marginTop: 8 }}>Coupon Details</div>

          <div style={M_ROW2}>
            <div style={M_ROW}>
              <span style={M_LBL}>Accrual Type</span>
              <select style={{ ...M_SEL, width: 130 }} value={form.accrualType} onChange={e => set("accrualType", e.target.value)}>
                <option value="">—</option>
                {accrualTypes.map(a => <option key={a.type} value={a.type}>{a.name}</option>)}
              </select>
            </div>
            <div style={M_ROW}>
              <span style={{ ...M_LBL, width: 72 }}>Coupon Rate</span>
              <input type="number" step="0.01" style={{ ...M_INP, width: 80 }} value={form.couponRate} onChange={e => set("couponRate", e.target.value)} />
            </div>
          </div>

          <div style={M_ROW2}>
            <div style={M_ROW}>
              <span style={M_LBL}>Period Length</span>
              <input type="number" style={{ ...M_INP, width: 44 }} value={form.periodLength} onChange={e => set("periodLength", e.target.value)} />
              <select style={{ ...M_SEL, width: 80 }} value={form.periodType} onChange={e => set("periodType", e.target.value)}>
                <option value="">—</option>
                {periodTypes.map(p => <option key={p.type} value={p.type}>{p.name}</option>)}
              </select>
            </div>
            <div style={M_ROW}>
              <span style={{ ...M_LBL, width: 100 }}>Coupon Start Date</span>
              <input type="date" style={{ ...M_INP, width: 130 }} value={form.couponStartDate} onChange={e => set("couponStartDate", e.target.value)} />
            </div>
          </div>

          <div style={{ ...M_ROW, paddingLeft: 18 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
              <input type="checkbox" checked={form.shortFirstPeriod} onChange={e => set("shortFirstPeriod", e.target.checked)} />
              Short 1st Period
            </label>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "8px 14px", borderTop: "1px solid #ccc", background: "#f5f5f5" }}>
          <button onClick={handleSave} disabled={saving} style={{ padding: "5px 24px", background: saving ? "#aaa" : "#e8e8e8", border: "1px solid #aaa", borderRadius: 3, fontSize: 12, cursor: saving ? "not-allowed" : "pointer" }}>{saving ? "Saving…" : "Save"}</button>
          <button onClick={onClose}   disabled={saving} style={{ padding: "5px 24px", background: "#e8e8e8", border: "1px solid #aaa", borderRadius: 3, fontSize: 12, cursor: "pointer" }}>Cancel</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function IssuedBondsListGrid({ onSelectBond, filters }) {
  const [apiData, setApiData]         = useState([]);
  const [rawData, setRawData]         = useState([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [selectedRow, setSelectedRow]     = useState(null);
  const [confirmRow,  setConfirmRow]       = useState(null);
  const [showNewBond, setShowNewBond]     = useState(false);
  const dataGridRef    = useRef(null);
  const contextMenuRef = useRef(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await axios.post(getApiUrl(API_CONFIG.BONDS.ISSUED_LIST), { filter: filters?.showFilters ?? false });
      const data = res.data?.data || [];
      setRawData(data);
      setApiData(data);
    } catch (e) {
      console.error("Issued bond list fetch failed:", e);
      setRawData([]); setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [filters?.showFilters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (!rawData.length) return;
    const f = filters || {};
    const hasFilter = f.showPrescribed || f.showMatured || f.fromDate || f.toDate;
    if (!hasFilter) { setApiData(rawData); return; }
    const filtered = rawData.filter((d) => {
      let ok = false;
      if (f.showPrescribed && d.prescribed) ok = true;
      if (f.showMatured    && d.matured)    ok = true;
      if (!f.showPrescribed && !f.showMatured) ok = true;
      if (ok && f.fromDate) {
        const dt   = new Date(d.valueDate);
        const from = new Date(f.fromDate); from.setHours(0, 0, 0, 0);
        if (dt < from) ok = false;
      }
      if (ok && f.toDate) {
        const dt = new Date(d.valueDate);
        const to = new Date(f.toDate); to.setHours(23, 59, 59, 999);
        if (dt > to) ok = false;
      }
      return ok;
    });
    setApiData(filtered);
  }, [filters, rawData]);

  const matureUnMature = useCallback(async (row, status) => {
    try {
      await axios.post(getApiUrl(API_CONFIG.BONDS.BOND_MATURE_UNMATURE), { bondID: row.id, status });
      fetchData();
    } catch (e) {
      console.error("Mature/UnMature bond failed:", e);
    }
  }, [fetchData]);

  const handleMatureBond = useCallback((row) => {
    setConfirmRow(row);
  }, []);
  const handleUnMatureBond = useCallback((row) => matureUnMature(row, false), [matureUnMature]);
  const handleExportToExcel = useCallback(() => {
    dataGridRef.current?.instance?.exportToExcel(false);
  }, []);

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((row) => {
      setSelectedRow(row);
      onSelectBond?.(row);
    });
  }, [onSelectBond]);

  const onRowClick = useCallback((e) => {
    if (e.event && e.event.button === 2) {
      e.event.preventDefault();
      if (e.data) {
        setSelectedRow(e.data);
        dataGridRef.current?.instance?.selectRowsByIndexes([e.rowIndex]);
        contextMenuRef.current?.instance?.show({ x: e.event.pageX, y: e.event.pageY });
      }
    } else if (e.data) {
      setSelectedRow(e.data);
      onSelectBond?.(e.data);
    }
  }, [onSelectBond]);

  const onContextMenuPreparing = useCallback((e) => {
    if (!e.items) e.items = [];
    if (e.row && (e.row.rowType === "data" || e.row.rowType === "detail")) {
      const d = e.row.data;
      e.items.push(
        { text: "Mature Bond",     disabled: d.status === 0 || d.status === 10, onClick: () => handleMatureBond(d) },
        { text: "UnMature Bond",   disabled: d.status === 0 || d.status === -1, onClick: () => handleUnMatureBond(d) },
        { text: "Export to Excel", icon: "export",                               onClick: () => handleExportToExcel() }
      );
      setSelectedRow(d);
    }
  }, [handleMatureBond, handleUnMatureBond, handleExportToExcel]);

  const onContextMenuItemClick = useCallback((e) => {
    if (!selectedRow) return;
    const text = e.itemData.text;
    switch (text) {
      case "Mature Bond":   handleMatureBond(selectedRow);   break;
      case "UnMature Bond": handleUnMatureBond(selectedRow); break;
      case "Export to Excel": handleExportToExcel();         break;
      default: break;
    }
  }, [selectedRow, handleMatureBond, handleUnMatureBond, handleExportToExcel]);

  return (
    <div style={{ position: "relative" }}>
      {showNewBond && (
        <NewBondModal
          onClose={() => setShowNewBond(false)}
          onSaved={() => { setShowNewBond(false); fetchData(); }}
        />
      )}
      {confirmRow && (
        <ConfirmModal
          message="Are you sure you want to mature this bond?"
          onConfirm={() => { matureUnMature(confirmRow, true); setConfirmRow(null); }}
          onCancel={() => setConfirmRow(null)}
        />
      )}
      <LoadPanel visible={isLoading} message="Loading issued bonds…" showIndicator showPane shading shadingColor="rgba(0,0,0,0.5)" />

      <DataGrid
        ref={dataGridRef}
        id="issuedBondsDataGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing
        allowColumnReordering
        columnAutoWidth={false}
        hoverStateEnabled
        rowAlternationEnabled
        onSelectionChanged={selectEmployee}
        onRowClick={onRowClick}
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: 12 }}
        height="calc(100vh - 200px)"
      >
        <Scrolling mode="virtual" showScrollbar="always" useNative={false} />
        <ColumnChooser enabled mode="select" />
        <ColumnFixing enabled />
        <FilterRow visible />
        <SearchPanel visible />
        <Selection mode="single" />
        <Export enabled formats={exportFormats} />
        <MasterDetail enabled component={DetailSection} defaultExpandedRows={[]} autoExpandAll={true} />

        <Toolbar>
          <Item location="before">
            <Button className="refresh-button" icon="refresh" hint="Refresh" onClick={fetchData} />
          </Item>
            <Item location="before">
            <Button className="new-button" icon="file" hint="New Bond" onClick={() => setShowNewBond(true)} />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" />
          <Item name="exportButton" />
        </Toolbar>

        <Column dataField="prescribed" caption="Status" width={44} cellRender={StatusCell} allowSorting={false} allowHiding />

        <Column dataField="id"        visible={false} allowHiding />
        <Column dataField="shortName" caption="Short Name"  width={140} allowHiding />
        <Column dataField="name"      caption="Bond Name"   minWidth={200} allowHiding />
        <Column dataField="issuer"    caption="Issuer"      minWidth={160} allowHiding />
        <Column dataField="bondTypeName"          caption="Type"         width={100} allowHiding />
        <Column dataField="currCode"              caption="CCY"          width={60}  allowHiding />
        <Column dataField="couponRate"            caption="Coupon Rate"  width={100} format={{ type: "fixedPoint", precision: 2 }} allowHiding />
        <Column dataField="couponsPerYear"        caption="# Per Year"   width={80}  allowHiding />
        <Column dataField="couponPeriodLength"    caption="Period"       width={70}  allowHiding />
        <Column dataField="periodTypeName"        caption="Period Type"  width={100} allowHiding />
        <Column dataField="couponPaymentPeriod"   caption="Pay Period"   width={80}  allowHiding />
        <Column dataField="couponAccrualTypeName" caption="Accrual"      width={90}  allowHiding />
        <Column dataField="value"       caption="Face Value"    width={110} format={{ type: "fixedPoint", precision: 2 }} allowHiding />
        <Column dataField="price"       caption="Price"         width={110} format={{ type: "fixedPoint", precision: 2 }} allowHiding />
        <Column dataField="issuedUnits" caption="Issued Units"  width={100} allowHiding />
        <Column dataField="tradeUnits"  caption="Trade Units"   width={90}  allowHiding />
        <Column dataField="tenor"       caption="Tenor"         width={80}  allowHiding />
        <Column dataField="yearLength"  caption="Year Length"   width={90}  allowHiding />
        <Column dataField="valueDate"    caption="Value Date"    width={120} allowHiding />
        <Column dataField="maturityDate" caption="Maturity Date" width={120} allowHiding />
        <Column dataField="prescribed"  caption="Prescribed"    width={85}  allowHiding />
        <Column dataField="matured"     caption="Matured"       width={72}  allowHiding />
        <Column dataField="summary"     caption="Summary"       minWidth={200} allowHiding />
      </DataGrid>

      <ContextMenu
        ref={contextMenuRef}
        target="#issuedBondsDataGrid"
        showEvent="none"
        hideOnOutsideClick
        onItemClick={onContextMenuItemClick}
      />
    </div>
  );
}

export default IssuedBondsListGrid;
