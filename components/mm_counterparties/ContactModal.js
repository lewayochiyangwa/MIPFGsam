import { useState, useMemo } from "react";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const EMPTY = {
  fullName:"", contactType:0, identificationType:0, identificationNo:"",
  phoneNo:"", mobileNo:"", faxNo:"", emailAddress:"",
  physicalAddress1:"", physicalAddress2:"", physicalAddress3:"", physicalCity:0, physicalCountry:0,
  postalAddress1:"",  postalAddress2:"",  postalAddress3:"",  postalCity:0,  postalCountry:0,
  contactID:0,
};

const ContactModal = ({ isOpen, onClose, onSave, params, counterpartyID }) => {
  const [form, setForm] = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);

  const cityRaw          = params?.City || [];
  const physicalCityOpts = useMemo(() => cityRaw.filter((c) => c.countryID === form.physicalCountry).map((x) => <option key={x.id} value={x.id}>{x.name}</option>), [cityRaw, form.physicalCountry]);
  const postalCityOpts   = useMemo(() => cityRaw.filter((c) => c.countryID === form.postalCountry).map((x)  => <option key={x.id} value={x.id}>{x.name}</option>), [cityRaw, form.postalCountry]);

  if (!isOpen) return null;

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setD = (k) => (e) => setForm((p) => ({ ...p, [k]: Number(e.target.value) }));

  const mapOpt = (arr) => (arr || []).map((x) => (
    <option key={x.id ?? x.type} value={x.id ?? x.type}>{x.name ?? x.reason}</option>
  ));

  const countryOptions = mapOpt(params?.Country || []);

  const setPhysicalCountry = (e) => setForm((p) => ({ ...p, physicalCountry: Number(e.target.value), physicalCity: 0 }));
  const setPostalCountry   = (e) => setForm((p) => ({ ...p, postalCountry:   Number(e.target.value), postalCity:   0 }));
  const copyAddr = () => setForm((p) => ({
    ...p, postalAddress1: p.physicalAddress1, postalAddress2: p.physicalAddress2,
    postalAddress3: p.physicalAddress3, postalCity: p.physicalCity, postalCountry: p.physicalCountry,
  }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        counterpartyID:       0,
        mmCounterpartyID:     counterpartyID || 0,
        stockBrokerID:        0,
        custodianID:          0,
        transferSecretaryID:  0,
        contactType:          Number(form.contactType) || 0,
        name:                 form.fullName,
        physicalAddress:      form.physicalAddress1,
        physicalAddress2:     form.physicalAddress2,
        physicalAddress3:     form.physicalAddress3,
        physicalCity:         Number(form.physicalCity) || 0,
        physicalCountry:      Number(form.physicalCountry) || 0,
        postalAddress:        form.postalAddress1,
        postalAddress2:       form.postalAddress2,
        postalAddress3:       form.postalAddress3,
        postalCity:           Number(form.postalCity) || 0,
        postalCountry:        Number(form.postalCountry) || 0,
        phoneNo:              form.phoneNo,
        phoneNo2:             form.mobileNo,
        faxNo:                form.faxNo,
        emailAddress:         form.emailAddress,
        identificationType:   Number(form.identificationType) || 0,
        identificationNo:     form.identificationNo,
        contactID:            form.contactID || 0,
        update:               (form.contactID || 0) > 0,
        delete:               false,
      };

      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CONTACT_CREATE_EX2), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Save failed (${response.status}): ${errText}`);
      }

      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server returned error");

      const returnedId = result.data?.ContactID ?? result.data?.contactID ?? result.data?.id;
      if (returnedId) setForm((p) => ({ ...p, contactID: Number(returnedId) }));

      onSave?.(form);
    } catch (e) {
      console.error("Contact save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };
  const handleClose = () => { setForm(EMPTY); onClose(); };

  // ── styles (matching AccountModal Windows-dialog look) ──────────────────
  const S = {
    overlay: { position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:9999 },
    dialog:  { background:"#f0f0f0", width:600, borderRadius:2, boxShadow:"0 4px 24px rgba(0,0,0,0.45)", display:"flex", flexDirection:"column", fontFamily:"Segoe UI, Arial, sans-serif", fontSize:12 },
    titleBar:{ background:"#2a5298", color:"#fff", padding:"6px 8px", display:"flex", alignItems:"center", justifyContent:"space-between" },
    titleBtn:{ background:"transparent", border:"1px solid rgba(255,255,255,0.4)", color:"#fff", width:20, height:20, cursor:"pointer", fontSize:11, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:1 },
    body:    { padding:"8px 14px 12px", display:"flex", flexDirection:"column", gap:5 },
    section: { background:"#4a4a4a", color:"#fff", padding:"3px 8px", fontSize:11, fontWeight:"bold", marginTop:6, marginBottom:3 },
    grid2:   { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4px 16px" },
    row:     { display:"flex", alignItems:"center", gap:6, minHeight:24 },
    label:   { width:108, textAlign:"right", color:"#333", flexShrink:0, fontSize:12 },
    input:   { flex:1, height:22, padding:"1px 4px", border:"1px solid #aaa", borderRadius:1, fontSize:12, background:"#fff" },
    select:  { flex:1, height:24, padding:"1px 4px", border:"1px solid #aaa", borderRadius:1, fontSize:12, background:"#fff" },
    footer:  { display:"flex", justifyContent:"flex-end", gap:8, padding:"8px 14px", borderTop:"1px solid #ccc" },
    btn:     { padding:"4px 20px", border:"1px solid #888", borderRadius:2, cursor:"pointer", fontSize:12, background:"#f0f0f0" },
    btnPrim: { padding:"4px 20px", border:"1px solid #555", borderRadius:2, cursor:"pointer", fontSize:12, background:"#ddd", fontWeight:"bold" },
    copyBtn: { padding:"2px 6px", border:"1px solid #aaa", borderRadius:2, cursor:"pointer", fontSize:11, background:"#e5e7eb", title:"Copy physical to postal" },
  };

  const Row = ({ label, children }) => (
    <div style={S.row}><span style={S.label}>{label}</span>{children}</div>
  );

  const Input  = ({ field, ...rest }) => <input  style={S.input}  value={form[field]} onChange={setF(field)} {...rest} />;
  const Select = ({ field, onChange, children }) => (
    <select style={S.select} value={form[field]} onChange={onChange ?? setD(field)}>
      <option value={0}>-- Select --</option>
      {children}
    </select>
  );

  return (
    <div style={S.overlay} onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
      <div style={S.dialog}>

        {/* Title bar */}
        <div style={S.titleBar}>
          <span style={{ fontWeight:"bold", fontSize:12 }}>Contact</span>
          <div style={{ display:"flex", gap:2 }}>
            <button style={S.titleBtn}>─</button>
            <button style={S.titleBtn}>□</button>
            <button style={{ ...S.titleBtn, background:"#c0392b", borderColor:"#c0392b" }} onClick={handleClose}>✕</button>
          </div>
        </div>

        <div style={S.body}>

          {/* Basic Details */}
          <div style={S.section}>Basic Details</div>
          <div style={S.grid2}>
            <Row label="Fullname">
              <Input field="fullName" />
            </Row>
            <Row label="Identification Type">
              <Select field="identificationType">
                {mapOpt(params?.IdentificationType || [])}
              </Select>
            </Row>
            <Row label="Contact Type">
              <Select field="contactType">
                {mapOpt(params?.ContactType || [])}
              </Select>
            </Row>
            <Row label="Identification No.">
              <Input field="identificationNo" />
            </Row>
          </div>

          {/* Contact Information */}
          <div style={S.section}>Contact Information</div>
          <div style={S.grid2}>
            <Row label="Phone No.">   <Input field="phoneNo" /></Row>
            <Row label="Email Address"><Input field="emailAddress" /></Row>
            <Row label="Mobile No.">  <Input field="mobileNo" /></Row>
            <div />
            <Row label="Fax No.">     <Input field="faxNo" /></Row>
          </div>

          {/* Contact Addresses */}
          <div style={S.section}>Contact Addresses</div>
          <div style={S.grid2}>
            {/* Physical */}
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              <Row label="Physical Address"><Input field="physicalAddress1" /></Row>
              <Row label=""><Input field="physicalAddress2" /></Row>
              <Row label=""><Input field="physicalAddress3" /></Row>
            </div>
            {/* Postal */}
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              <div style={S.row}>
                <span style={S.label}>Postal Address</span>
                <input style={{ ...S.input, flex:1 }} value={form.postalAddress1} onChange={setF("postalAddress1")} />
                <button style={S.copyBtn} onClick={copyAddr} title="Copy physical to postal">⧉</button>
              </div>
              <Row label=""><Input field="postalAddress2" /></Row>
              <Row label=""><Input field="postalAddress3" /></Row>
            </div>

            {/* Country row */}
            <Row label="Country">
              <select style={S.select} value={form.physicalCountry} onChange={setPhysicalCountry}>
                <option value={0}>-- Select --</option>
                {countryOptions}
              </select>
            </Row>
            <Row label="Country">
              <select style={S.select} value={form.postalCountry} onChange={setPostalCountry}>
                <option value={0}>-- Select --</option>
                {countryOptions}
              </select>
            </Row>

            {/* City row */}
            <Row label="City">
              <select style={S.select} value={form.physicalCity} onChange={setD("physicalCity")}>
                <option value={0}>-- Select --</option>
                {physicalCityOpts}
              </select>
            </Row>
            <Row label="City">
              <select style={S.select} value={form.postalCity} onChange={setD("postalCity")}>
                <option value={0}>-- Select --</option>
                {postalCityOpts}
              </select>
            </Row>
          </div>

        </div>

        {/* Footer */}
        <div style={S.footer}>
          <button style={{ ...S.btnPrim, opacity: isSaving ? 0.6 : 1 }} onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving…" : "Save"}
          </button>
          <button style={S.btn} onClick={handleClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default ContactModal;
