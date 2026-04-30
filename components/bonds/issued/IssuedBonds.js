import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import SplitPane from "react-split-pane";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import IssuedBondsListGrid from "./IssuedBondsListGrid";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import InLineCheckFieldsFields from "../../orders/InLineCheckFieldsFields";
import CheckBoxFields from "../../orders/CheckBoxFields";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import "../../mm_placement/MMPlacement.css";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid, Column, FilterRow, SearchPanel, Paging, Scrolling, Toolbar, Item,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { FaChessKing } from "react-icons/fa";

const fmtNum  = (v, dp = 2) => v != null ? Number(v).toFixed(dp) : "—";

const fmtDate = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  if (isNaN(d)) return v;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, "-");
};

function CouponStatusCell({ data }) {
  const s = { display: "flex", alignItems: "center", justifyContent: "center" };
  if (data.status === 2)  return <div style={s}><FaChessKing size={16} color="gold" /></div>;
  if (data.status === -1) return <div style={s}><AlertTriangle size={16} color="orange" /></div>;
  if (data.status === 1)  return <div style={s}><CheckCircle2 size={16} color="green" /></div>;
  return <div style={s}><span style={{ fontSize: 11, color: "#999" }}>–</span></div>;
}

/* ── Styles shared by modal ───────────────────────────────────────────── */
const SEC_HDR = {
  background: "#e8e8e8", padding: "5px 10px", fontWeight: 700,
  fontSize: 12, color: "#333", borderLeft: "3px solid #aaa", marginBottom: 6,
};
const LBL  = { fontSize: 11, color: "#555", width: 90, flexShrink: 0 };
const LBLB = { fontSize: 11, color: "#4a7ab5", width: 90, flexShrink: 0 };
const VAL  = { fontSize: 12, fontWeight: 500, color: "#222" };
const ROW  = { display: "flex", alignItems: "center", gap: 8, padding: "3px 10px" };
const ROW2 = { display: "flex", alignItems: "center", gap: 24, padding: "3px 10px" };
const INP  = {
  border: "1px solid #bbb", borderRadius: 2, padding: "3px 6px",
  fontSize: 12, width: 160, outline: "none",
};

function NewCouponModal({ bond, onClose, onSaved }) {
  const [bondView, setBondView] = React.useState(null);
  const [viewLoading, setViewLoading] = React.useState(false);

  React.useEffect(() => {
    if (!bond?.id) { setBondView(null); return; }
    setViewLoading(true);
    axios.post(getApiUrl(API_CONFIG.BONDS.BOND_VIEW), { bondID: bond.id })
      .then((r) => setBondView(r.data?.data?.[0] ?? null))
      .catch((e) => console.error("Bond view fetch failed:", e))
      .finally(() => setViewLoading(false));
  }, [bond?.id]);

  const bv = bondView;

  const [form, setForm] = React.useState({ period: "", startDate: "", paymentDate: "", redeemDate: "", tenor: "", rate: "", redeemable: false });
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (bv) setForm(f => ({ ...f, rate: bv.couponRate ?? "" }));
  }, [bv?.couponRate]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toISO = (d) => d ? new Date(d).toISOString() : null;

  const handleSave = () => {
    setSaving(true);
    axios.post(getApiUrl(API_CONFIG.BONDS.BOND_COUPON_CREATE), {
      bondID:          bond?.id ?? 0,
      rate:            Number(form.rate) || 0,
      period:          Number(form.period) || 0,
      startDate:       toISO(form.startDate),
      paymentDate:     toISO(form.paymentDate),
      redemptionDate:  toISO(form.redeemDate),
      redeemable:      form.redeemable,
      redeemed:        false,
      bondCouponID:    0,
      update:          false,
      delete:          false,
    })
      .then(() => { onSaved?.(); onClose(); })
      .catch((e) => console.error("Create coupon failed:", e))
      .finally(() => setSaving(false));
  };

  return createPortal(
    <div style={{
      position: "fixed", inset: 0, zIndex: 99999,
      display: "flex", alignItems: "center", justifyContent: "center",
      backgroundColor: "rgba(0,0,0,0.45)",
    }}>
      <div style={{ background: "#f0f0f0", width: 520, borderRadius: 4, boxShadow: "0 8px 32px rgba(0,0,0,0.3)", overflow: "hidden" }}>

        {/* Title bar */}
        <div style={{ background: "#2a5298", color: "#fff", padding: "6px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Bond Coupon</span>
          <button onClick={onClose} style={{ background: "#c0392b", border: "none", color: "#fff", width: 20, height: 20, cursor: "pointer", borderRadius: 2, fontSize: 12, lineHeight: 1 }}>✕</button>
        </div>

        <div style={{ padding: "10px 0 6px" }}>
          {/* ── Bond Details ── */}
          <div style={SEC_HDR}>Bond Details{viewLoading ? "  Loading…" : ""}</div>

          <div style={ROW}>
            <span style={LBL}>Bond Name</span>
            <span style={VAL}>{bv?.name || "—"}</span>
          </div>
          <div style={ROW2}>
            <div style={ROW}>
              <span style={LBL}>Value Date</span>
              <span style={{ ...VAL, width: 90, textAlign: "right" }}>{fmtDate(bv?.valueDate)}</span>
            </div>
            <div style={ROW}>
              <span style={LBLB}>Coupon Rate</span>
              <span style={{ ...VAL, width: 60, textAlign: "right" }}>{fmtNum(bv?.couponRate)}</span>
            </div>
          </div>
          <div style={ROW2}>
            <div style={ROW}>
              <span style={LBL}>Maturity Date</span>
              <span style={{ ...VAL, width: 90, textAlign: "right" }}>{fmtDate(bv?.maturityDate)}</span>
            </div>
            <div style={ROW}>
              <span style={LBLB}>Tenor</span>
              <span style={{ ...VAL, width: 60, textAlign: "right" }}>{bv?.tenor ?? "—"}</span>
            </div>
          </div>

          {/* ── Coupon Details ── */}
          <div style={{ ...SEC_HDR, marginTop: 10 }}>Coupon Details</div>

          <div style={ROW}>
            <span style={LBL}>Period No.</span>
            <input type="number" style={{ ...INP, width: 80 }} value={form.period} onChange={e => set("period", e.target.value)} />
          </div>
          <div style={ROW}>
            <span style={LBL}>Start Date</span>
            <input type="date" style={INP} value={form.startDate} onChange={e => set("startDate", e.target.value)} />
          </div>
          <div style={ROW2}>
            <div style={ROW}>
              <span style={LBL}>Payment Date</span>
              <input type="date" style={INP} value={form.paymentDate} onChange={e => set("paymentDate", e.target.value)} />
            </div>
            <div style={ROW}>
              <span style={LBLB}>Tenor</span>
              <input type="number" style={{ ...INP, width: 80 }} value={form.tenor} onChange={e => set("tenor", e.target.value)} />
            </div>
          </div>
          <div style={ROW}>
            <span style={LBL}>Redeem Date</span>
            <input type="date" style={INP} value={form.redeemDate} onChange={e => set("redeemDate", e.target.value)} />
          </div>
          <div style={ROW}>
            <span style={LBL}>Rate</span>
            <input type="number" step="0.01" style={{ ...INP, width: 80, textAlign: "right" }} value={form.rate} onChange={e => set("rate", e.target.value)} />
            <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, marginLeft: 8 }}>
              <input type="checkbox" checked={form.redeemable} onChange={e => set("redeemable", e.target.checked)} />
              Redeemable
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

function RedeemCouponModal({ couponID, onClose, onSaved }) {
  const [cv, setCv]               = React.useState(null);
  const [cvLoading, setCvLoading] = React.useState(false);
  const [rate, setRate]           = React.useState("");

  React.useEffect(() => {
    if (!couponID) { setCv(null); return; }
    setCvLoading(true);
    axios.post(getApiUrl(API_CONFIG.BONDS.BOND_COUPON_VIEW), { bondCouponID: couponID })
      .then((r) => {
        const d = r.data?.data?.[0] ?? null;
        setCv(d);
        if (d) setRate(d.rate ?? "");
      })
      .catch((e) => console.error("Coupon view fetch failed:", e))
      .finally(() => setCvLoading(false));
  }, [couponID]);

  const handleSave = () => {
    console.log("Redeem coupon:", { bondCouponID: couponID, rate });
    onSaved?.();
    onClose();
  };

  return createPortal(
    <div style={{
      position: "fixed", inset: 0, zIndex: 99999,
      display: "flex", alignItems: "center", justifyContent: "center",
      backgroundColor: "rgba(0,0,0,0.45)",
    }}>
      <div style={{ background: "#f0f0f0", width: 460, borderRadius: 4, boxShadow: "0 8px 32px rgba(0,0,0,0.3)", overflow: "hidden" }}>

        {/* Title bar */}
        <div style={{ background: "#2a5298", color: "#fff", padding: "6px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Bond Coupon Redemption</span>
          <button onClick={onClose} style={{ background: "#c0392b", border: "none", color: "#fff", width: 20, height: 20, cursor: "pointer", borderRadius: 2, fontSize: 12, lineHeight: 1 }}>✕</button>
        </div>

        <div style={{ padding: "10px 0 6px" }}>
          {/* ── Coupon Details ── */}
          <div style={SEC_HDR}>Coupon Details{cvLoading ? "  Loading…" : ""}</div>

          <div style={ROW}>
            <span style={LBL}>Bond Name</span>
            <span style={VAL}>{cv?.bondName || "—"}</span>
          </div>
          <div style={ROW}>
            <span style={LBL}>Period No.</span>
            <span style={VAL}>{cv?.period ?? "—"}</span>
          </div>
          <div style={ROW}>
            <span style={LBL}>Payment Date</span>
            <span style={VAL}>{fmtDate(cv?.paymentDate)}</span>
          </div>
          <div style={ROW}>
            <span style={LBL}>Redeem Date</span>
            <span style={VAL}>{fmtDate(cv?.redemptionDate)}</span>
          </div>

          {/* ── Redemption Details ── */}
          <div style={{ ...SEC_HDR, marginTop: 10 }}>Redemption Details</div>

          <div style={ROW}>
            <span style={LBL}>Rate</span>
            <input
              type="number" step="0.01"
              style={{ ...INP, width: 100, textAlign: "right" }}
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "8px 14px", borderTop: "1px solid #ccc", background: "#f5f5f5" }}>
          <button onClick={handleSave} style={{ padding: "5px 24px", background: "#e8e8e8", border: "1px solid #aaa", borderRadius: 3, fontSize: 12, cursor: "pointer" }}>Save</button>
          <button onClick={onClose}   style={{ padding: "5px 24px", background: "#e8e8e8", border: "1px solid #aaa", borderRadius: 3, fontSize: 12, cursor: "pointer" }}>Cancel</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

const IssuedBonds = () => {
  const [selectedBond, setSelectedBond] = useState(null);

  /* ── Pricing state ──────────────────────────────────────────────────── */
  const [priceData,    setPriceData]    = useState([]);
  const [priceLoading, setPriceLoading] = useState(false);

  useEffect(() => {
    if (!selectedBond?.id) { setPriceData([]); return; }
    setPriceLoading(true);
    axios
      .post(getApiUrl(API_CONFIG.BONDS.BOND_PRICE_LIST), {
        bondID:    selectedBond.id,
        valueDate: new Date().toISOString(),
      })
      .then((r) => setPriceData(r.data?.data || []))
      .catch((e) => console.error("Bond price list fetch failed:", e))
      .finally(() => setPriceLoading(false));
  }, [selectedBond?.id]);

  /* ── All Allocations state ──────────────────────────────────────────── */
  const [allocData,    setAllocData]    = useState([]);
  const [allocLoading, setAllocLoading] = useState(false);

  useEffect(() => {
    if (!selectedBond?.id) { setAllocData([]); return; }
    setAllocLoading(true);
    axios
      .post(getApiUrl(API_CONFIG.BONDS.BOND_ALLOCATION_LIST), { bondID: selectedBond.id, filter: true })
      .then((r) => setAllocData(r.data?.data || []))
      .catch((e) => console.error("Bond allocation list fetch failed:", e))
      .finally(() => setAllocLoading(false));
  }, [selectedBond?.id]);

  /* ── Coupons state ───────────────────────────────────────────────────── */
  const [couponData,    setCouponData]    = useState([]);
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    if (!selectedBond?.id) { setCouponData([]); return; }
    setCouponLoading(true);
    axios
      .post(getApiUrl(API_CONFIG.BONDS.BOND_COUPON_LIST), { bondID: selectedBond.id, filter: true })
      .then((r) => setCouponData(r.data?.data || []))
      .catch((e) => console.error("Bond coupon list fetch failed:", e))
      .finally(() => setCouponLoading(false));
  }, [selectedBond?.id]);

  /* ── Coupon context menu ────────────────────────────────────────────── */
  const couponGridRef = useRef(null);

  const refreshCoupons = useCallback(() => {
    if (!selectedBond?.id) return;
    setCouponLoading(true);
    axios.post(getApiUrl(API_CONFIG.BONDS.BOND_COUPON_LIST), { bondID: selectedBond.id, filter: true })
      .then((r) => setCouponData(r.data?.data || []))
      .catch((e) => console.error(e))
      .finally(() => setCouponLoading(false));
  }, [selectedBond?.id]);

  const onCouponContextMenuPreparing = useCallback((e) => {
    if (!e.items) e.items = [];
    if (e.row && e.row.rowType === "data") {
      const row = e.row.data;
      const s = row.status;
      e.items.push(
        { text: "New Coupon",        onClick: () => setShowNewCoupon(true) },
        { text: "Edit Coupon",       onClick: () => console.log("Edit coupon", row) },
        { text: "Redeem Coupon",     disabled: s === 2 || s === 10 || s === -1, onClick: () => setRedeemCouponID(row.id) },
        { text: "Settle Redemption", disabled: s === -1, onClick: () => {
          axios.post(getApiUrl(API_CONFIG.BONDS.BOND_COUPON_SETTLE), {
            bondCouponID:   row.id,
            status:         true,
            settlementDate: new Date().toISOString(),
          })
            .then(() => refreshCoupons())
            .catch((e) => console.error("Settle redemption failed:", e));
        }},
        { text: "Un-redeem Coupon",  disabled: s === -1, onClick: () => {
          axios.post(getApiUrl(API_CONFIG.BONDS.BOND_COUPON_REDEEM), {
            bondCouponID: row.id,
            status:       false,
            rate:         row.rate ?? 0,
          })
            .then(() => refreshCoupons())
            .catch((e) => console.error("Un-redeem coupon failed:", e));
        }},
        { text: "Export to Excel",   icon: "export", onClick: () => couponGridRef.current?.instance?.exportToExcel(false) },
      );
    }
  }, [refreshCoupons]);

  /* ── Redeem coupon modal state ──────────────────────────────────────── */
  const [redeemCouponID, setRedeemCouponID] = useState(null);

  /* ── View-Options filter state ──────────────────────────────────────── */
  const [showNewCoupon, setShowNewCoupon] = useState(false);

  const [showFilters,    setShowFilters]    = useState(false);
  const [showPrescribed, setShowPrescribed] = useState(false);
  const [showMatured,    setShowMatured]    = useState(false);
  const [fromDate,       setFromDate]       = useState(null);
  const [toDate,         setToDate]         = useState(null);

  const b = selectedBond;

  return (
    <div className="orders-container">
      {redeemCouponID && (
        <RedeemCouponModal
          couponID={redeemCouponID}
          onClose={() => setRedeemCouponID(null)}
          onSaved={() => { setRedeemCouponID(null); refreshCoupons(); }}
        />
      )}
      {showNewCoupon && (
        <NewCouponModal
          bond={selectedBond}
          onClose={() => setShowNewCoupon(false)}
          onSaved={refreshCoupons}
        />
      )}
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>

        {/* ── LEFT: bond list grid ─────────────────────────────────── */}
        <div className="left-pane-grid">
          <IssuedBondsListGrid
            onSelectBond={setSelectedBond}
            filters={{ showFilters, showPrescribed, showMatured, fromDate, toDate }}
          />
        </div>

        {/* ── RIGHT: detail tabs ──────────────────────────────────── */}
        <div>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Bond Details</Tab>
              <Tab>Pricing</Tab>
              <Tab>Coupons</Tab>
              <Tab>All Allocations</Tab>
              <Tab>View Options</Tab>
            </TabList>

            {/* ── Bond Details ──────────────────────────────────────── */}
            <TabPanel>
              <OrderDetailsTexts2
                name="Short Name"        value={b?.shortName || "—"}
                name2="Bond Year Length" value2={b?.yearLength ?? "—"}
              />
              <OrderDetailsTexts2
                name="Name"              value={b?.name || "—"}
              />
              <OrderDetailsTexts2
                name="Issuer"            value={b?.issuer || "—"}
              />
              <OrderDetailsTexts2
                name="Type"              value={b?.bondTypeName || "—"}
                name2="Currency"         value2={b?.currCode || "—"}
              />

              <OrderDetailsTexts2
                name="Accrual"           value={b?.couponAccrualTypeName || "—"}
                name2="Coupon Rate"      value2={fmtNum(b?.couponRate)}
              />
              <OrderDetailsTexts2
                name="Period"            value={b ? `${b.couponPeriodLength}  ${b.periodTypeName || ""}` : "—"}
                name2="Payment Period"   value2={b?.couponPaymentPeriod ?? "—"}
              />
              <OrderDetailsTexts2
                name="# Per Year"        value={fmtNum(b?.couponsPerYear)}
              />
              <div className="ml-36">
                <CheckBoxFields name="Short 1st Period" checked={b?.shortFirstCouponPeriod || false} />
              </div>

              <OrderDetailsTexts2
                name="Face Value"        value={fmtNum(b?.value)}
                name2="Issued Units"     value2={b?.issuedUnits ?? "—"}
              />
              <OrderDetailsTexts2
                name="Price"             value={fmtNum(b?.price)}
                name2="Trade Units"      value2={b?.tradeUnits ?? "—"}
              />
              <OrderDetailsTexts2
                name="Value Date"        value={fmtDate(b?.valueDate)}
              />
              <OrderDetailsTexts2
                name="Maturity Date"     value={fmtDate(b?.maturityDate)}
              />
              <OrderDetailsTexts2
                name="Tenor"             value={b?.tenor ?? "—"}
              />
              <div className="ml-36">
                <CheckBoxFields name="Prescribed" checked={b?.prescribed || false} />
                <CheckBoxFields name="Matured"    checked={b?.matured    || false} />
              </div>
            </TabPanel>

            {/* ── Pricing ───────────────────────────────────────────── */}
            <TabPanel>
              <OrderDetailsTexts2
                name="Accrual"         value={b?.couponAccrualTypeName || "—"}
                name2="Period Length"  value2={b ? `${b.couponPeriodLength}  ${b.periodTypeName || ""}` : "—"}
              />
              <OrderDetailsTexts2
                name="Payment Period"  value={b?.couponPaymentPeriod ?? "—"}
              />

              <div style={{ position: "relative", marginTop: 6 }}>
                <LoadPanel
                  visible={priceLoading}
                  message="Loading pricing…"
                  showIndicator showPane shading
                  shadingColor="rgba(0,0,0,0.2)"
                />
                <DataGrid
                  dataSource={priceData}
                  showBorders
                  rowAlternationEnabled
                  hoverStateEnabled
                  allowColumnResizing
                  noDataText={priceLoading ? "Loading…" : b ? "No pricing data" : "Select a bond to view pricing"}
                  height={320}
                  style={{ fontSize: 12 }}
                >
                  <Paging defaultPageSize={25} />
                  <Scrolling mode="virtual" />
                  <FilterRow visible />
                  <SearchPanel visible placeholder="Search…" width={160} />

                  <Column dataField="year"         caption="Year"         width={70}  />
                  <Column dataField="ordinal"      caption="Ordinal"      width={70}  alignment="right" />
                  <Column dataField="couponValue"  caption="CouponValue"  width={120} format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="faceValue"    caption="FaceValue"    width={120} format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="presentValue" caption="PresentValue" minWidth={120} format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                </DataGrid>
              </div>
            </TabPanel>

            {/* ── Coupons ───────────────────────────────────────────── */}
            <TabPanel>
              <OrderDetailsTexts2
                name="Accrual"         value={b?.couponAccrualTypeName || "—"}
                name2="Period Length"  value2={b ? `${b.couponPeriodLength}  ${b.periodTypeName || ""}` : "—"}
              />
              <OrderDetailsTexts2
                name="Payment Period"  value={b?.couponPaymentPeriod ?? "—"}
                name2="Bond Year Length" value2={b?.yearLength ?? "—"}
              />

              <div style={{ position: "relative", marginTop: 6 }}>
                <LoadPanel
                  visible={couponLoading}
                  message="Loading coupons…"
                  showIndicator showPane shading
                  shadingColor="rgba(0,0,0,0.2)"
                />
                <DataGrid
                  ref={couponGridRef}
                  id="couponDataGrid"
                  dataSource={couponData}
                  keyExpr="id"
                  showBorders
                  rowAlternationEnabled
                  hoverStateEnabled
                  allowColumnResizing
                  columnAutoWidth={false}
                  noDataText={couponLoading ? "Loading…" : b ? "No coupons for this bond" : "Select a bond to view coupons"}
                  height={340}
                  style={{ fontSize: 12 }}
                  onContextMenuPreparing={onCouponContextMenuPreparing}
                >
                  <Paging defaultPageSize={50} />
                  <Scrolling mode="virtual" showScrollbar="always" useNative={false} />
                  <FilterRow visible />
                  <SearchPanel visible placeholder="Search…" width={160} />
                  <Toolbar>
                    <Item location="before">
                      <div style={{ marginLeft: 10 }} />
                    </Item>
                    <Item location="before">
                      <Button icon="refresh" hint="Refresh" onClick={refreshCoupons} />
                    </Item>
                    <Item location="before">
                      <Button icon="file" hint="New" onClick={() => setShowNewCoupon(true)} />
                    </Item>
                    <Item location="before">
                      <Button icon="edit" hint="Edit" onClick={() => console.log("Edit coupon")} />
                    </Item>
                    <Item name="searchPanel" />
                  </Toolbar>

                  <Column dataField="status" caption="Status" width={50} cellRender={CouponStatusCell} allowSorting={false} />
                  <Column dataField="period"          caption="Period"          minWidth={70}  alignment="right" />
                  <Column dataField="rate"            caption="Rate"            minWidth={80}  format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="value"           caption="Value"           minWidth={100} format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="tenor"           caption="Tenor"           minWidth={70}  alignment="right" />
                  <Column dataField="startDate"       caption="Start Date"      minWidth={110} />
                  <Column dataField="paymentDate"     caption="Payment Date"    minWidth={110} />
                  <Column dataField="redemptionDate"  caption="Redemption Date" minWidth={130} />
                  <Column dataField="redeemable"      caption="Redeemable"      minWidth={90}  dataType="boolean" />
                  <Column dataField="redeemed"        caption="Redeemed"        minWidth={85}  dataType="boolean" />
                  <Column dataField="settled"         caption="Settled"         minWidth={70}  dataType="boolean" />
                  <Column dataField="edited"          caption="Edited"          minWidth={65}  dataType="boolean" />
                </DataGrid>
              </div>
            </TabPanel>

            {/* ── All Allocations ───────────────────────────────────── */}
            <TabPanel>
              <div style={{ position: "relative" }}>
                <LoadPanel
                  visible={allocLoading}
                  message="Loading allocations…"
                  showIndicator showPane shading
                  shadingColor="rgba(0,0,0,0.2)"
                />
                <DataGrid
                  dataSource={allocData}
                  keyExpr="id"
                  showBorders
                  rowAlternationEnabled
                  hoverStateEnabled
                  allowColumnResizing
                  noDataText={allocLoading ? "Loading…" : b ? "No allocations for this bond" : "Select a bond to view allocations"}
                  height={340}
                  style={{ fontSize: 12 }}
                >
                  <Paging defaultPageSize={50} />
                  <Scrolling mode="virtual" />
                  <FilterRow visible />
                  <SearchPanel visible placeholder="Search…" width={160} />

                  <Column dataField="dealNo"              caption="Deal No."       width={100} />
                  <Column dataField="clientNo"            caption="Client No."     width={80}  />
                  <Column dataField="counterpartyName"    caption="Client Name"    minWidth={180} />
                  <Column dataField="accountNo"           caption="Account No."    width={120} />
                  <Column dataField="price"               caption="Price"          width={110} format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="valueDate"           caption="Value Date"     width={110} />
                  <Column dataField="tax"                 caption="Tax"            width={80}  format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="commission"          caption="Commission"     width={100} format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="sellCommission"      caption="Sell Comm."     width={90}  format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  {/*<Column dataField="vat"                 caption="VAT"            width={75}  format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="witholdingTax"       caption="WHT"            width={75}  format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="totalPrice"          caption="Total Price"    width={110} format={{ type: "fixedPoint", precision: 2 }} alignment="right" />
                  <Column dataField="settlementDate"      caption="Settled Date"   width={110} />
                  <Column dataField="confirmed"           caption="Confirmed"      width={80}  dataType="boolean" />
                  <Column dataField="settled"             caption="Settled"        width={70}  dataType="boolean" />
                  <Column dataField="settlementConfirmed" caption="Sett. Conf."    width={80}  dataType="boolean" />
                  <Column dataField="dealTypeName"        caption="Deal Type"      width={100} />
                  <Column dataField="currCode"            caption="CCY"            width={55}  />
                  <Column dataField="userName"            caption="User"           width={90}  />*/}
                </DataGrid>
              </div>
            </TabPanel>

            {/* ── View Options ──────────────────────────────────────── */}
            <TabPanel>
              <InLineCheckFieldsFields
                name="Show Prescribed"
                checked={showPrescribed}
                onCheckedChange={setShowPrescribed}
                name2="Show Matured"
                checked2={showMatured}
                onCheckedChange2={setShowMatured}
              />
              <div className="ml-48 mt-3 w-3xs">
                <InLineDatePickerFields name="From Date" value={fromDate} onDateChange={setFromDate} />
              </div>
              <div className="ml-48 mt-2 w-3xs">
                <InLineDatePickerFields name="To Date"   value={toDate}   onDateChange={setToDate}   />
              </div>
              <div className="ml-40">
                <CheckBoxFields name="Apply Filters" checked={showFilters} onCheckedChange={setShowFilters} />
              </div>
            </TabPanel>
          </Tabs>
        </div>
      </SplitPane>
    </div>
  );
};

export default IssuedBonds;
