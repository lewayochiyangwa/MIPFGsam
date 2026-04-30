import React, { useState, useEffect } from "react";
import SplitPane from "react-split-pane";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import BondsListGrid from "./BondsListGrid";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import InLineCheckFieldsFields from "../../orders/InLineCheckFieldsFields";
import CheckBoxFields from "../../orders/CheckBoxFields";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import "../../mm_placement/MMPlacement.css";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid, Column, FilterRow, SearchPanel, Paging, Scrolling,
} from "devextreme-react/data-grid";
import { LoadPanel } from "devextreme-react/load-panel";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const Bonds = () => {
  const [selectedDeal, setSelectedDeal] = useState(null);

  /* ── View-Options filter state ──────────────────────────────────────── */
  /* ── Allocations state ──────────────────────────────────────────────── */
  const [allocations, setAllocations]       = useState([]);
  const [allocLoading, setAllocLoading]     = useState(false);

  useEffect(() => {
    if (!selectedDeal?.id) { setAllocations([]); return; }
    setAllocLoading(true);
    axios
      .post(getApiUrl(API_CONFIG.BONDS.DEAL_ALLOCATION_LIST), { bondDealID: selectedDeal.id, filter: false })
      .then((r) => setAllocations(r.data?.data || []))
      .catch((e) => console.error("Allocation fetch failed:", e))
      .finally(() => setAllocLoading(false));
  }, [selectedDeal?.id]);

  /* ── View-Options filter state ──────────────────────────────────────── */
  const [showFilters,   setShowFilters]   = useState(false);
  const [showConfirmed, setShowConfirmed] = useState(false);
  const [showRejected,  setShowRejected]  = useState(false);
  const [showTerminated,setShowTerminated]= useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate,   setToDate]   = useState(null);

  const d = selectedDeal;

  return (
    <div className="orders-container">
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>

        {/* ── LEFT: deal list grid ──────────────────────────────────── */}
        <div className="left-pane-grid">
          <BondsListGrid
            onSelectDeal={setSelectedDeal}
            filters={{ showFilters, showConfirmed, showRejected, showTerminated, fromDate, toDate }}
          />
        </div>

        {/* ── RIGHT: detail tabs ───────────────────────────────────── */}
        <div>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Bond Details</Tab>
              <Tab>Settlement</Tab>
              <Tab>Allocations</Tab>
              <Tab>View Options</Tab>
            </TabList>

            {/* ── Bond Details ──────────────────────────────────────── */}
            <TabPanel>
              <OrderDetailsTexts2
                name="Deal No."     value={d?.dealNo    || "—"}
                name2="Order No."   value2={d?.orderNo  || "—"}
              />
              <OrderDetailsTexts2
                name="Counterparty" value={d?.counterpartyName || "—"}
              />
              <OrderDetailsTexts2
                name="Bond Name"    value={d?.bondName      || "—"}
                name2="Short Name"  value2={d?.bondShortName || "—"}
              />
              <OrderDetailsTexts2
                name="Issuer"       value={d?.issuer         || "—"}
                name2="Instrument"  value2={d?.instrumentTypeName || "—"}
              />
              <OrderDetailsTexts2
                name="Deal Type"    value={d?.dealTypeName   || "—"}
                name2="Currency"    value2={d?.currCode      || "—"}
              />
              <OrderDetailsTexts2
                name="Face Value"   value={d?.faceValue?.toFixed(2)  ?? "—"}
                name2="Price"       value2={d?.price?.toFixed(2)     ?? "—"}
              />
              <OrderDetailsTexts2
                name="Total Price"  value={d?.totalPrice?.toFixed(2) ?? "—"}
                name2="Commission"  value2={d?.commission?.toFixed(2) ?? "—"}
              />
              <OrderDetailsTexts2
                name="Tax"          value={d?.tax?.toFixed(2)           ?? "—"}
                name2="VAT"         value2={d?.vat?.toFixed(2)          ?? "—"}
              />
              <OrderDetailsTexts2
                name="WHT"          value={d?.witholdingTax?.toFixed(2) ?? "—"}
                name2="Handling Fee" value2={d?.handlingFee?.toFixed(2) ?? "—"}
              />
              <OrderDetailsTexts2
                name="Inst. Limit"  value={d?.instrumentLimit?.toFixed(2) ?? "—"}
                name2="Stamp Duty"  value2={d?.stampDuty?.toFixed(2)      ?? "—"}
              />
              <OrderDetailsTexts2
                name="Value Date"   value={d?.valueDate      || "—"}
                name2="Settled Date" value2={d?.settlementDate || "—"}
              />
              <OrderDetailsTexts2
                name="Created"      value={d?.creationDate   || "—"}
                name2="User"        value2={d?.userName      || "—"}
              />

              <InLineCheckFieldsFields
                name="Confirmed"    checked={d?.confirmed  || false}
                name2="Rejected"    checked2={d?.rejected  || false}
              />
              <InLineCheckFieldsFields
                name="Settled"      checked={d?.settled             || false}
                name2="Sett. Confirmed" checked2={d?.settlementConfirmed || false}
              />
              <InLineCheckFieldsFields
                name="Prescribed"   checked={d?.prescribed  || false}
                name2="Terminated"  checked2={d?.terminated || false}
              />

              {d?.terminationComment && (
                <OrderDetailsTexts2
                  name="Term. Comment" value={d.terminationComment}
                />
              )}
              {d?.penaltyFee != null && (
                <OrderDetailsTexts2
                  name="Penalty Fee"   value={d.penaltyFee?.toFixed(2) ?? "—"}
                  name2="Mat. Interest" value2={d.matAccruedInterest?.toFixed(2) ?? "—"}
                />
              )}
            </TabPanel>

            {/* ── Settlement ────────────────────────────────────────── */}
            <TabPanel>
              <div className="card-divider">Deal Settlement</div>
              <OrderDetailsTexts2
                name="Reference No." value={d?.paymentReferenceNo?.toString() || "—"}
                name2="Payment Type" value2={d?.paymentTypeName || "—"}
              />
              <OrderDetailsTexts2
                name="Settlement Date" value={d?.settlementDate || "—"}
              />
              <div className="ml-36">
                <CheckBoxFields name="Settled"              checked={d?.settled             || false} />
                <CheckBoxFields name="Settlement Confirmed" checked={d?.settlementConfirmed || false} />
              </div>
            </TabPanel>

            {/* ── Allocations ───────────────────────────────────────── */}
            <TabPanel>
              <div style={{ height: "calc(100vh - 300px)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
                <LoadPanel
                  visible={allocLoading}
                  message="Loading allocations…"
                  showIndicator showPane shading
                  shadingColor="rgba(0,0,0,0.3)"
                />
                <div style={{ flex: 1, overflow: "auto" }}>
                  <DataGrid
                    dataSource={allocations}
                    keyExpr="id"
                    showBorders
                    rowAlternationEnabled
                    hoverStateEnabled
                    allowColumnResizing
                    noDataText={allocLoading ? "Loading…" : selectedDeal ? "No allocations for this deal" : "Select a deal to view allocations"}
                    height="100%"
                  >
                <Paging defaultPageSize={25} />
                <Scrolling mode="virtual" />
                <FilterRow visible />
                <SearchPanel visible placeholder="Search allocations…" width={180} />

                <Column dataField="dealNo"           caption="Deal No"      width={100} />
                <Column dataField="accountNo"        caption="Account No"   width={120} />
                <Column dataField="counterpartyName" caption="Counterparty" minWidth={160} />
                <Column dataField="faceValue"        caption="Face Value"   width={110} format={{ type:"fixedPoint", precision:2 }} />
                <Column dataField="price"            caption="Price"        width={100} format={{ type:"fixedPoint", precision:2 }} />
                <Column dataField="totalPrice"       caption="Total Price"  width={110} format={{ type:"fixedPoint", precision:2 }} />
                <Column dataField="valueDate"        caption="Value Date"   width={110} />
                <Column dataField="settlementDate"   caption="Settled Date" width={110} />
                <Column dataField="confirmed"        caption="Conf."        width={55}  />
                <Column dataField="settled"          caption="Settled"      width={60}  />
                <Column dataField="terminated"       caption="Term."        width={55}  />
                <Column dataField="dealTypeName"     caption="Type"         width={90}  />
                <Column dataField="currCode"         caption="CCY"          width={55}  />
                <Column dataField="penaltyFee"       caption="Penalty"      width={90}  format={{ type:"fixedPoint", precision:2 }} />
                <Column dataField="matAccruedInterest" caption="Mat. Int."  width={90}  format={{ type:"fixedPoint", precision:2 }} />
                <Column dataField="terminationComment" caption="Term. Comment" minWidth={150} />
                <Column dataField="userName"         caption="User"         width={90}  />
              </DataGrid>
                </div>
              </div>
            </TabPanel>

            {/* ── View Options ──────────────────────────────────────── */}
            <TabPanel>
              <InLineCheckFieldsFields
                name="Show Confirmed Deals"
                checked={showConfirmed}
                onCheckedChange={setShowConfirmed}
                name2="Show Rejected Deals"
                checked2={showRejected}
                onCheckedChange2={setShowRejected}
              />
              <InLineCheckFieldsFields
                name="Show Terminated Deals"
                checked={showTerminated}
                onCheckedChange={setShowTerminated}
                name2=""
                checked2={false}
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

export default Bonds;
