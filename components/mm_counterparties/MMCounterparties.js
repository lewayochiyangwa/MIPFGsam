"use client";
import { useState, useMemo, useEffect,useRef  } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import Toolbar, { Item } from "devextreme-react/toolbar";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import AccountModal from "./AccountModal";
import ContactModal from "./ContactModal";
import CounterpartySearchModal from "./CounterpartySearchModal";
import {
  DataGrid, Column, ColumnChooser, FilterRow, SearchPanel,
  Paging, Scrolling, Selection, Export, Toolbar as DxToolbar, Item as DxItem,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";
import "../client/ClientsAdd.css";
import "../client/ClientEdit.css";

const EMPTY = {
  counterpartyName:"",clientNo:"",licenseNo:"",code:"",vatRegNo:"",
  isBank:false,active:false,
  bankName:"",branchId:0,branchCode:"",accountType:0,accountNo:"",
  phoneNo:"",phoneNo2:"",mobileNo:"",faxNo:"",emailAddress:"",
  physicalAddress1:"",physicalAddress2:"",physicalAddress3:"",physicalCity:0,physicalCountry:0,
  postalAddress1:"",postalAddress2:"",postalAddress3:"",postalCity:0,postalCountry:0,
  creditLimit:"",debitLimit:"",dealLimit:"",actualDebitLimit:"",actualCreditLimit:"",
  creditLimitPct:"",debitLimitPct:"",bookSizePct:"",
  counterpartyID:0,
};

const MMCounterparties = () => {
  const [form, setForm] = useState(EMPTY);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showAccountModal, setShowAccountModal]   = useState(false);
  const [showContactModal, setShowContactModal]   = useState(false);
  const [showSearchModal,  setShowSearchModal]    = useState(false);

  const formRef    = useRef(form);
  const activeTabRef = useRef(0);
  useEffect(() => {
    formRef.current = form;
  }, [form]);

  // ── Contacts list ──────────────────────────────────────────────────────────
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);

  useEffect(() => { fetchContacts(form.counterpartyID); }, [form.counterpartyID]); // eslint-disable-line

  const fetchContacts = async (cpID) => {
    if (!cpID) return;
    setContactsLoading(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.CLIENT.COUNTERPARTY_CONTACT_LIST), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ clientID: 0, counterpartyID: cpID, stockBrokerID: 0, custodianID: 0, transferSecretaryID: 0 }),
      });
      const json = await res.json();
      setContacts(json?.data || []);
    } catch (e) {
      console.error("Contact list fetch failed:", e);
    } finally {
      setContactsLoading(false);
    }
  };

  // ── Bank details (fetched from dedicated endpoint) ──────────────────────
  const [bankBranchRaw, setBankBranchRaw]   = useState([]);
  const [accountTypeRaw, setAccountTypeRaw] = useState([]);

  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.PARAMS.BANK_DETAILS_PARAMS), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((r) => r.json())
      .then((json) => {
        setBankBranchRaw(json?.data?.BankBranch || []);
        setAccountTypeRaw(json?.data?.BankAccountType || []);
      })
      .catch((e) => console.error("BankDetailsParams fetch failed:", e));
  }, []);

  // Unique bank names from BankBranch
  const bankOptions = useMemo(() => {
    const seen = new Set();
    return bankBranchRaw
      .filter((b) => { if (seen.has(b.name)) return false; seen.add(b.name); return true; })
      .map((b) => ({ label: b.name, value: b.name }));
  }, [bankBranchRaw]);

  // Branches filtered by selected bank
  const branchOptions = useMemo(
    () => bankBranchRaw
      .filter((b) => b.name === form.bankName)
      .map((b) => ({ label: `${b.branchName}${b.branchNo ? " (" + b.branchNo + ")" : ""}`, value: b.id })),
    [bankBranchRaw, form.bankName]
  );

  const accountTypeOptions = useMemo(
    () => accountTypeRaw.map((a) => ({ label: a.name, value: a.type })),
    [accountTypeRaw]
  );

  // ── Country / City (from persisted clientparams) ─────────────────────────
  const params        = useSelector((s) => s.clientparams?.data);
  const countryOptions = useMemo(
    () => (params?.Country || []).map((x) => ({ label: x.name, value: x.id })),
    [params]
  );

  const cityRawData = useMemo(() => params?.City || [], [params]);
  const physicalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === form.physicalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, form.physicalCountry]
  );
  const postalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === form.postalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, form.postalCountry]
  );

  const setF  = (k) => (e)   => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setD  = (k) => (v)   => setForm((p) => ({ ...p, [k]: v }));
  const setC  = (k) => (e)   => setForm((p) => ({ ...p, [k]: e.target.checked }));

  const setPhysicalCountry = (v) => setForm((p) => ({ ...p, physicalCountry: Number(v), physicalCity: 0 }));
  const setPostalCountry   = (v) => setForm((p) => ({ ...p, postalCountry:   Number(v), postalCity:   0 }));

  const setBankName = (v) => setForm((p) => ({ ...p, bankName: v, branchId: 0, branchCode: "" }));
  const setBranch   = (v) => {
    const branch = bankBranchRaw.find((b) => b.id === Number(v));
    setForm((p) => ({ ...p, branchId: Number(v), branchCode: branch?.branchNo ?? "" }));
  };

  const copyAddr = () => setForm((p) => ({
    ...p, postalAddress1:p.physicalAddress1, postalAddress2:p.physicalAddress2,
    postalAddress3:p.physicalAddress3, postalCity:p.physicalCity, postalCountry:p.physicalCountry,
  }));

  const handleSave = async () => {
    setIsSaving(true);
    const currentForm = formRef.current;
    
    try {
      const payload = {
        clientNo:               currentForm.clientNo,
        name:                   currentForm.counterpartyName,
        licenseNo:              currentForm.licenseNo,
        code:                   currentForm.code,
        vatRegistrationNo:      currentForm.vatRegNo,
        bankID:                 currentForm.branchId || 0,
        bankAccountType:        Number(currentForm.accountType) || 0,
        bankAccountNo:          currentForm.accountNo,
        physicalAddress:        currentForm.physicalAddress1,
        physicalAddress2:       currentForm.physicalAddress2,
        physicalAddress3:       currentForm.physicalAddress3,
        physicalCity:           currentForm.physicalCity || 0,
        physicalCountry:        currentForm.physicalCountry || 0,
        postalAddress:          currentForm.postalAddress1,
        postalAddress2:         currentForm.postalAddress2,
        postalAddress3:         currentForm.postalAddress3,
        postalCity:             currentForm.postalCity || 0,
        postalCountry:          currentForm.postalCountry || 0,
        phoneNo:                currentForm.phoneNo,
        phoneNo2:               currentForm.phoneNo2,
        phoneNo3:               currentForm.mobileNo,
        faxNo:                  currentForm.faxNo,
        emailAddress:           currentForm.emailAddress,
        creditLimit:            Number(currentForm.creditLimit) || 0,
        debitLimit:             Number(currentForm.debitLimit) || 0,
        settlementLimit:        Number(currentForm.dealLimit) || 0,
        creditLimitPercentage:  Number(currentForm.creditLimitPct) || 0,
        debitLimitPercentage:   Number(currentForm.debitLimitPct) || 0,
        bookSizePercentage:     Number(currentForm.bookSizePct) || 0,
        maximumPlacementNominal: 0,
        isBank:                 currentForm.isBank,
        active:                 currentForm.active,
        counterpartyID:         currentForm.counterpartyID || 0,
        update:                 currentForm.counterpartyID > 0,
        delete:                 false,
      };

      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CREATE_COUNTERPARTY), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Save failed (${response.status}): ${errText}`);
      }

      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server returned error");

      let returnedId = result.data?.CounterpartyID || result.data?.counterpartyID || result.data?.counterpartyId || result.data?.id;
      if (!returnedId && typeof result.data === 'number') {
        returnedId = result.data;
      }
      
      if (returnedId) {
        setForm((p) => ({ ...p, counterpartyID: Number(returnedId) }));
      }
      console.log("✅ Counterparty saved, ID:", returnedId);
      setIsEditing(false);
    } catch (e) {
      console.error("❌ Save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const tbRefresh = useMemo(()=>({ icon:"refresh", hint:"Refresh", onClick:()=>console.log("Refresh") }),[]);
  const tbSearch  = useMemo(()=>({ icon:"search",  hint:"Search",  onClick:()=>setShowSearchModal(true) }),[]);
  const tbNew     = useMemo(()=>({ icon:"file",    hint:"New",     onClick:()=>{
    if      (activeTabRef.current === 1) { setShowAccountModal(true); }
    else if (activeTabRef.current === 2) { setShowContactModal(true); }
    else { setForm(EMPTY); setIsEditing(true); }
  } }),[]);
  const tbEdit    = useMemo(()=>({ icon:"edit",    hint:"Edit",    disabled:isEditing,            onClick:()=>setIsEditing(true) }),[isEditing]);
  
  // Use a stable reference for handleSave to avoid closing over old state inside DevExtreme options
  const handleSaveRef = useRef(handleSave);
  useEffect(() => { handleSaveRef.current = handleSave; }, [handleSave]);
  const tbSave    = useMemo(()=>({ icon:"save",    hint:"Save",    disabled:!isEditing||isSaving, onClick: () => handleSaveRef.current() }),[isEditing,isSaving]);
  
  const tbCancel  = useMemo(()=>({ icon:"remove",  hint:"Cancel",  disabled:!isEditing,           onClick:()=>{ setForm(EMPTY); setIsEditing(false); } }),[isEditing]);
  const tbPrint   = useMemo(()=>({ icon:"print",   hint:"Print",   onClick:()=>console.log("Print") }),[]);
 

  const F = (name, field, ro=false) => (
    <InLineOrderDetailsFields name={name} value={form[field]} onInput={setF(field)} disabled={ro || !isEditing} />
  );
  const D = (name, field, options) => (
    <InLineOrderDetailsDropdown name={name} value={form[field]} options={options} onSelect={setD(field)} disabled={!isEditing} />
  );

  return (
    <div className="transactions-container" style={{ padding:"6px 8px" }}>
      <Toolbar>
        <Item widget="dxButton" options={tbRefresh} location="before" />
         <Item widget="dxButton" options={tbSearch}  location="before" />
        <Item widget="dxButton" options={tbNew}     location="before" />
        <Item widget="dxButton" options={tbEdit}    location="before" />
        <Item widget="dxButton" options={tbSave}    location="before" />
        <Item widget="dxButton" options={tbCancel}  location="before" />
        <Item widget="dxButton" options={tbPrint}   location="before" />
       
      </Toolbar>

      <CounterpartySearchModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onSelect={(cp) => {
          setForm({
            ...EMPTY,
            counterpartyID:   cp.id                     || 0,
            counterpartyName: cp.name                   || "",
            clientNo:         cp.clientNo               || "",
            licenseNo:        cp.licenceNo              || "",
            code:             cp.code                   || "",
            vatRegNo:         cp.vatRegistrationNo      || "",
            isBank:           cp.isBank                 ?? false,
            active:           cp.active                 ?? false,
            branchId:         cp.bankID                 || 0,
            accountNo:        cp.bankAccountNo          || "",
            accountType:      cp.bankAccountType        || 0,
            phoneNo:          cp.phoneNo                || "",
            phoneNo2:         cp.phoneNo2               || "",
            mobileNo:         cp.phoneNo3               || "",
            faxNo:            cp.faxNo                  || "",
            emailAddress:     cp.emailAddress           || "",
            physicalAddress1: cp.physicalAddress        || "",
            physicalAddress2: cp.physicalAddress2       || "",
            physicalAddress3: cp.physicalAddress3       || "",
            physicalCity:     cp.physicalCity           || 0,
            physicalCountry:  cp.physicalCountry        || 0,
            postalAddress1:   cp.postalAddress          || "",
            postalAddress2:   cp.postalAddress2         || "",
            postalAddress3:   cp.postalAddress3         || "",
            postalCity:       cp.postalCity             || 0,
            postalCountry:    cp.postalCountry          || 0,
            creditLimit:      cp.creditLimit            ?? "",
            debitLimit:       cp.debitLimit             ?? "",
            dealLimit:        cp.settlementLimit        ?? "",
            creditLimitPct:   cp.creditLimitPercentage  ?? "",
            debitLimitPct:    cp.debitLimitPercentage   ?? "",
            bookSizePct:      cp.bookSizePercentage     ?? "",
            actualCreditLimit: cp.actualCredit          ?? "",
            actualDebitLimit:  cp.actualDebit           ?? "",
          });
        }}
      />

      <AccountModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        onSave={(data) => { console.log("Account saved:", data); setShowAccountModal(false); }}
        counterpartyID={form.counterpartyID}
        params={params}
      />

      <ContactModal
        isOpen={showContactModal}
        onClose={() => setShowContactModal(false)}
        onSave={() => { setShowContactModal(false); fetchContacts(formRef.current.counterpartyID); }}
        params={params}
        counterpartyID={form.counterpartyID}
      />

      <Tabs onSelect={(i) => { activeTabRef.current = i; }}>
        <TabList>
          <Tab>Counterparty Details</Tab>
          <Tab>Risk</Tab>
          <Tab>Contacts</Tab>
        </TabList>

        <TabPanel>
          <div style={{ maxWidth:900, paddingTop:10 }}>
            <div className="card-divider">Basic Details</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4">
              {F("Counterparty Name","counterpartyName")}
              {F("Client No.","clientNo")}
              {F("License No.","licenseNo")}
              {F("Code","code")}
              {F("VAT Reg. No.","vatRegNo")}
              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={form.isBank} onChange={setC("isBank")} disabled={!isEditing} className="w-3.5 h-3.5" /> Is Bank
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={form.active} onChange={setC("active")} disabled={!isEditing} className="w-3.5 h-3.5" /> Active
                </label>
              </div>
            </div>

            <div className="card-divider2">Banking Details</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4">
              <InLineOrderDetailsDropdown name="Bank Name"    value={form.bankName}   options={bankOptions}        onSelect={setBankName} disabled={!isEditing} />
              {D("Account Type","accountType",accountTypeOptions)}
              <InLineOrderDetailsDropdown name="Branch Name"  value={form.branchId}   options={branchOptions}      onSelect={setBranch}   disabled={!isEditing || !form.bankName} />
              {F("Account No.","accountNo")}
              {F("Branch Code","branchCode",true)}
            </div>

            <div className="card-divider2">Contact Information</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4">
              {F("Phone No.","phoneNo")}     {F("Email Address","emailAddress")}
              {F("Phone No. (2)","phoneNo2")} <div/>
              {F("Mobile No.","mobileNo")}   <div/>
              {F("Fax No.","faxNo")}
            </div>

            <div className="card-divider2">Contact Addresses</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4">
              <div className="space-y-2">
                {F("Physical Address","physicalAddress1")}
                {F("","physicalAddress2")}
                {F("","physicalAddress3")}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1">{F("Postal Address","postalAddress1")}</div>
                  <button onClick={copyAddr} disabled={!isEditing}
                    style={{ background:"#e5e7eb", border:"1px solid #d1d5db", borderRadius:4, padding:"4px 6px",
                             cursor:isEditing?"pointer":"not-allowed", opacity:isEditing?1:0.4, fontSize:11 }}>
                    ⇐ Copy
                  </button>
                </div>
                {F("","postalAddress2")}
                {F("","postalAddress3")}
              </div>
              <InLineOrderDetailsDropdown name="Country" value={form.physicalCountry} options={countryOptions} onSelect={setPhysicalCountry} disabled={!isEditing} />
              <InLineOrderDetailsDropdown name="Country" value={form.postalCountry}  options={countryOptions} onSelect={setPostalCountry}   disabled={!isEditing} />
              <InLineOrderDetailsDropdown name="City"    value={form.physicalCity}   options={physicalCityOptions} onSelect={setD("physicalCity")} disabled={!isEditing} />
              <InLineOrderDetailsDropdown name="City"    value={form.postalCity}     options={postalCityOptions}   onSelect={setD("postalCity")}   disabled={!isEditing} />
            </div>
          </div>
        </TabPanel>

        <TabPanel>
          <div style={{ maxWidth:900, paddingTop:10 }}>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2">
              {F("Credit Limit","creditLimit")}        {F("Credit Limit %","creditLimitPct")}
              {F("Debit Limit","debitLimit")}          {F("Debit Limit %","debitLimitPct")}
              {F("Deal Limit","dealLimit")}            {F("Book Size %","bookSizePct")}
              {F("Actual Debit Limit","actualDebitLimit",true)}  <div/>
              {F("Actual Credit Limit","actualCreditLimit",true)}
            </div>
          </div>
        </TabPanel>

        <TabPanel>
          <div style={{ paddingTop:8 }}>
            <DataGrid
              dataSource={contacts}
              keyExpr="id"
              showBorders={false}
              showRowLines={true}
              showColumnLines={false}
              rowAlternationEnabled={true}
              hoverStateEnabled={true}
              allowColumnResizing={true}
              allowColumnReordering={true}
              columnAutoWidth={true}
              noDataText={contactsLoading ? "Loading…" : "No contacts found"}
              height={340}
              style={{ fontSize:12, fontFamily:"Segoe UI, Arial, sans-serif", borderRadius:8, overflow:"hidden", boxShadow:"0 2px 8px rgba(0,0,0,0.08)", border:"1px solid #e2e8f0" }}
              onCellPrepared={(e) => {
                if (e.rowType === "header") {
                  e.cellElement.style.cssText = "background:#2a5298;color:#fff;fontWeight:600;fontSize:11px;letterSpacing:0.04em;padding:8px 10px;borderBottom:none;";
                } else if (e.rowType === "data") {
                  e.cellElement.style.cssText = "padding:6px 10px;fontSize:12px;borderBottom:1px solid #f1f5f9;verticalAlign:middle;";
                } else if (e.rowType === "filter") {
                  e.cellElement.style.background = "#f8fafc";
                }
              }}
            >
              <Paging defaultPageSize={25} />
              <Scrolling mode="virtual" />
              <FilterRow visible={true} />
              <SearchPanel visible={true} placeholder="Search contacts…" width={200} />
              <ColumnChooser enabled={true} mode="select" />
              <Selection mode="single" />

              <DxToolbar>
                <DxItem location="before">
                  <div style={{ display:"flex", alignItems:"center", gap:8, padding:"4px 6px" }}>
                    <span style={{ fontSize:12, fontWeight:600, color:"#1e293b", letterSpacing:"0.03em", textTransform:"uppercase" }}>Contacts</span>
                    {contacts.length > 0 && (
                      <span style={{ background:"#2a5298", color:"#fff", borderRadius:10, fontSize:10, fontWeight:700, padding:"1px 8px" }}>
                        {contacts.length}
                      </span>
                    )}
                    {contactsLoading && (
                      <span style={{ fontSize:11, color:"#64748b", fontStyle:"italic" }}>Loading…</span>
                    )}
                  </div>
                </DxItem>
                <DxItem name="searchPanel" location="after" />
                <DxItem name="columnChooserButton" location="after" />
              </DxToolbar>

              <Column dataField="name"                   caption="Name"         minWidth={160} cellRender={({ value }) => (
                <span style={{ fontWeight:600, color:"#1e293b" }}>{value}</span>
              )} />
              <Column dataField="contactTypeName"        caption="Contact Type"  width={130} cellRender={({ value }) => value ? (
                <span style={{ background:"#e0e7ff", color:"#3730a3", borderRadius:4, padding:"2px 8px", fontSize:11, fontWeight:600 }}>{value}</span>
              ) : <span style={{ color:"#94a3b8" }}>—</span>} />
              <Column dataField="phoneNo"                caption="Phone"         width={130} />
              <Column dataField="phoneNo2"               caption="Mobile"        width={130} />
              <Column dataField="emailAddress"           caption="Email"         minWidth={180} cellRender={({ value }) => value ? (
                <span style={{ color:"#2563eb" }}>{value}</span>
              ) : <span style={{ color:"#94a3b8" }}>—</span>} />
              <Column dataField="physicalCityName"       caption="City"          width={110} />
              <Column dataField="physicalCountryName"    caption="Country"       width={110} />
              <Column dataField="identificationTypeName" caption="ID Type"       width={110} />
              <Column dataField="identificationNo"       caption="ID No."        width={100} />
              <Column dataField="creationDate"           caption="Created"       width={140} />
            </DataGrid>
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
};

export default MMCounterparties;
