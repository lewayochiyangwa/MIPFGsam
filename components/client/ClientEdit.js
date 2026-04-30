import React, { useState, useEffect, useRef ,useMemo  } from "react";
import "./ClientList.css";
import "./ClientEdit.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import CheckBoxFields from "../orders/CheckBoxFields";
import ClientIconRow from "./ClientIconRow";
import RiskAccounts from "./RiskAccounts";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
import ToobarComponent from "./ToolbarComponent";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSelector } from "react-redux";

const ClientEdit = ({ editingClient, setShowClientEdit, setEditingClient }) => {
  // Log props when component mounts
  useEffect(() => {

   /* if (editingClient) {
      console.log("📋 editingClient full data:", JSON.stringify(editingClient, null, 2));
    }*/
  }, [editingClient]);
  const [formData, setFormData] = useState({
    clientNo: "",
    salutationType: "",
    name: "",
    name2: "",
    identificationNo: "",
    identificationType: "",
    custodialGroupName: "",
    vatRegistrationNo: "",
    bpNumber: "",
    specialInstructions: "",
    phoneNo: "",
    phoneNo2: "",
    faxNo: "",
    emailAddress: "",
    emailAddress2: "",
    emailAddress3: "",
    emailAddress4: "",
    physicalAddress: "",
    physicalAddress2: "",
    physicalAddress3: "",
    postalAddress: "",
    postalAddress2: "",
    postalAddress3: "",
    // Dimensions
    dimension: "",
    dimension2: "",
    dimension3: "",
    dimension4: "",
    dimension5: "",
    dimension6: "", // Not in JSON, but exists in panel
  });

  const [dates, setDates] = useState({
    dateBirth: null,
    inceptionDate: null,
  });


  const [isActiveChecked, setIsActiveChecked] = useState(false);
  const [isUpfrontFeeChecked, setIsUpfrontFeeChecked] = useState(false);

  const [isTaxStatusChecked, setIsTaxStatusChecked] = useState(false); 
  const [isWTaxChecked, setIsWTaxChecked] = useState(false); 
  const [isResSHChecked, setIsResSHChecked] = useState(false); 
  const [isManagedChecked, setIsManagedChecked] = useState(false); 
  const [isLedgerFeesChecked, setIsLedgerFeesChecked] = useState(false); 
  const [isSendSmsChecked, setIsSendSmsChecked] = useState(false);
  const [isHoldStatementChecked, setIsHoldStatementChecked] = useState(false);
  const [isEmailStatementChecked, setIsEmailStatementChecked] = useState(false);

  const [isCorporate, setIsCorporate] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  
  const [selectedCustodialGroup, setSelectedCustodialGroup] = useState(1);

  const clientParamsState = useSelector((state) => state.clientparams);

  //=====================Countries And Cities================================
  const physicalCountryRawData = clientParamsState?.data?.Country || [];
  const physicalCityRawData = clientParamsState?.data?.City || [];

  const postalCountryRawData = clientParamsState?.data?.Country || [];
  const postalCityRawData = clientParamsState?.data?.City || [];
  const postalEmployerCountryRawData = clientParamsState?.data?.Country || [];

  //=======================Countries And Cities Ends============================

  //===================Custodial Group Drop Down======================
  const [custodialGroupRawData, setCustodialGroupRawData] = useState([]);
  // Fetch OtherAssetType Params
  useEffect(() => {
    const fetchCustodialGroups = async () => {
      try {
        // setLoading(true);
        //setError(null);

        const response = await fetch(
          getApiUrl(API_CONFIG.EQUITIES.EQCUSTODIAL_GROUP),
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        console.log("===================");
        console.log(response.body);
        if (!response.ok) {
          throw new Error(
            `Failed to fetch: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        console.log("📥 API Response Data:", data);

        // Handle both array and wrapped response formats
        let assetTypeArray = Array.isArray(data) ? data : data?.data || [];

        setCustodialGroupRawData(assetTypeArray);
      //  console.log("✅ Parsed CustodialGroup Array:", assetTypeArray);
      } catch (err) {
        // setError(err.message || "Unknown error occurred");
        console.error("❌ Error fetching CustodialGroup data:", err);
        setCustodialGroupRawData([]);
      } finally {
      }
    };

    fetchCustodialGroups();
  }, []);


  const custodialGroupOptions = useMemo(() => {
    if (
      !Array.isArray(custodialGroupRawData) ||
      custodialGroupRawData.length === 0
    ) {
      console.log("⚠️ No data available for dropdown");
      return [];
    }

    const formatted = custodialGroupRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("✅ Formatted CustodialGroup Options:", formatted);
    return formatted;
  }, [custodialGroupRawData]);


  const handleCustodialGroupSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCustodialGroup(numericValue);
    console.log("🎯 Selected Custodial Group ID:", numericValue);
  };

  //===================Custodial Group Drop Down ENDS!======================

    const clientEditState = useSelector((state) => state.clientedit);
    const clientEditRawData = clientEditState?.data;

    const clientTypeState = useSelector((state) => state.clientcreationtypeparams);
    const clientTypeRawData = clientTypeState?.data;


    //=====================Salutation Type=============================
     const [selectedSalutationType, setSelectedSalutationType] = useState(1);
        const salutationTypeRawData =
        clientParamsState?.data?.SalutationType || [];
    
          const salutationTypeOptions = React.useMemo(() => {
        console.log(
          "Mapping SalutationType for Dropdown:",
          salutationTypeRawData
        );
        const formatted = salutationTypeRawData.map((item) => ({
          label: item.name,
          value: item.type,
        }));
        console.log("✅ Formatted SalutationType Options:", formatted);
        return formatted;
      }, [salutationTypeRawData]);
    
        const handleSalutationTypeSelect = (newValue) => {
        const numericValue = Number(newValue);
        setSelectedSalutationType(numericValue);
        // Sync with formData
        setFormData((prev) => ({
          ...prev,
          salutationType: String(numericValue),
        }));
        console.log("🎯 Selected Salutation Type ID:", numericValue);
      };
    //=====================Salutation Type End=========================

  const handleEditClick = () => {
      // Toggle or explicitly set isEditing to true when the edit icon is clicked
      setIsEditing(true);
      console.log("ClientEdit: Entering Edit Mode.");
  };




  //====================Countries and Cities===================================
  const [selectedPhysicalCity, setSelectedPhysicalCity] = useState(1);
  const [selectedPostalCity, setSelectedPostalCity] = useState(1);

  const [selectedPhysicalCountry, setSelectedPhysicalCountry] = useState(1);
  const [selectedPostalCountry, setSelectedPostalCountry] = useState(1);

  const [selectedEmployerPhysicalCity, setSelectedEmployerPhysicalCity] =
    useState(1);
  const [selectedEmployerPostalCity, setSelectedEmployerPostalCity] =
    useState(1);

  const [selectedEmployerPhysicalCountry, setSelectedEmployerPhysicalCountry] =
    useState(1);
  const [selectedEmployerPostalCountry, setSelectedEmployerPostalCountry] =
    useState(1);

    // Format dropdown options
      const physicalCityOptions = React.useMemo(() => {
        console.log("Mapping PhysicalCity for Dropdown:", physicalCityRawData);
        const formatted = physicalCityRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
      //  console.log("✅ Formatted PhysicalCity Options:", formatted);
        return formatted;
      }, [physicalCityRawData]);
    
      const handlePhysicalCitySelect = (newValue) => {
        setSelectedPhysicalCity(Number(newValue));
       // console.log("Selected Physical City ID:", newValue);
      };
    
      const handlePostalCitySelect = (newValue) => {
        setSelectedPostalCity(Number(newValue));
       // console.log("Selected Postal City ID:", newValue);
      };
      const handlePostalCountrySelect = (newValue) => {
        setSelectedPostalCountry(Number(newValue));
       // console.log("Selected Postal Country ID:", newValue);
      };
    
      const handlePhysicalCountrySelect = (newValue) => {
        setSelectedPhysicalCountry(Number(newValue));
      //  console.log("Selected Physical Country ID:", newValue);
      };
    
      //==================Employer Handlers===============================
      const handleEmployerPhysicalCitySelect = (newValue) => {
        setSelectedEmployerPhysicalCity(Number(newValue));
      //  console.log("Selected Employer Physical City ID:", newValue);
      };
    
      const handleEmployerPostalCitySelect = (newValue) => {
        setSelectedEmployerPostalCity(Number(newValue));
       // console.log("Selected Employer Postal City ID:", newValue);
      };
      const handleEmployerPostalCountrySelect = (newValue) => {
        setSelectedEmployerPostalCountry(Number(newValue));
      //  console.log("Selected Employer Postal Country ID:", newValue);
      };
    
      const handleEmployerPhysicalCountrySelect = (newValue) => {
        setSelectedEmployerPhysicalCountry(Number(newValue));
      //  console.log("Selected Employer Physical Country ID:", newValue);
      };
    
      const postalCityOptions = React.useMemo(() => {
        const formatted = postalCityRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [postalCityRawData]);
    
      const physicalCountryOptions = React.useMemo(() => {
        const formatted = physicalCountryRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [physicalCountryRawData]);
    
      const postalCountryOptions = React.useMemo(() => {
        const formatted = postalCountryRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [postalCountryRawData]);
    
      //=====================Employer Options===============================
      const physicalEmployerCityOptions = React.useMemo(() => {
        const formatted = physicalCityRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [physicalCityRawData]);
    
      const postalEmployerCityOptions = React.useMemo(() => {
        const formatted = postalCityRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [postalCityRawData]);
    
      const physicalEmployerCountryOptions = React.useMemo(() => {
        const formatted = physicalCountryRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [physicalCountryRawData]);
    
      const postalEmployerCountryOptions = React.useMemo(() => {
        const formatted = postalEmployerCountryRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
     //   console.log("✅ Employer Postal Country Options:", formatted);
        return formatted;
      }, [postalEmployerCountryRawData]);
  //===================Countries and  Cities Ends======================

  //Passing editingClient from Parent
  useEffect(() => {
    // Use Redux data if available, otherwise use prop
    const clientData = clientEditRawData || editingClient;
    if (clientData) {
      console.log("xxxeditingClient received in ClientEdit:", clientData);
      setFormData({
        clientNo: clientData.clientNo || "",
        salutationType: clientData.salutationType,
        name: clientData.name || "",
        name2: clientData.name2 || "",
        identificationNo: clientData.identificationNo || "",
        inceptionDate: parseDate(clientData.inceptionDate) || "",
        dateOfBirth: parseDate(clientData.dateOfBirth) || "",
        // Use the friendly name if available, otherwise fallback to the ID
        identificationType: clientData.identificationTypeName || String(clientData.identificationType) || "",
        custodialGroupName: clientData.custodialGroupName || "",
        vatRegistrationNo: clientData.vatRegistrationNo || "",
        bpNumber: clientData.bpNumber || "",
        specialInstructions: clientData.specialInstructions || "",
        // Contact Info
        phoneNo: clientData.phoneNo || "",
        phoneNo2: clientData.phoneNo2 || "",
        faxNo: clientData.faxNo || "",
        emailAddress: clientData.emailAddress || "",
        emailAddress2: clientData.emailAddress2 || "",
        emailAddress3: clientData.emailAddress3 || "",
        emailAddress4: clientData.emailAddress4 || "",
        // Address Info
        physicalAddress: [clientData.physicalAddress, clientData.physicalAddress2, clientData.physicalAddress3].filter(Boolean).join(", "),
        postalAddress: [clientData.postalAddress, clientData.postalAddress2, clientData.postalAddress3].filter(Boolean).join(", "),
        // Dimensions
        dimension: clientData.dimensionName || String(clientData.dimension) || "",
        dimension2: clientData.dimension2Name || String(clientData.dimension2) || "",
        dimension3: clientData.dimension3Name || String(clientData.dimension3) || "",
        dimension4: clientData.dimension4Name || String(clientData.dimension4) || "",
        dimension5: clientData.dimension5Name || String(clientData.dimension5) || "",
        dimension6: "", // No direct map in JSON
      });

      // Set Dates
      setDates({
        dateBirth: parseDate(clientData.dateOfBirth),
        inceptionDate: parseDate(clientData.inceptionDate),
      });

      // Set Checkboxes based on boolean values
      setIsActiveChecked(clientData.active ?? false);
      setIsUpfrontFeeChecked(clientData.upfrontFee ?? false);
      setIsTaxStatusChecked(clientData.taxStatus ?? false); // Mapped to VAT field
      setIsWTaxChecked(clientData.withholdingTaxStatus ?? false);
      setIsResSHChecked(clientData.residentShareholdersTaxStatus ?? false);
      setIsManagedChecked(clientData.managed ?? false);
      setIsLedgerFeesChecked(clientData.ledgerFee ?? false);
      setIsSendSmsChecked(clientData.sendSMS ?? false);
      setIsHoldStatementChecked(clientData.holdStatement ?? false);
      setIsEmailStatementChecked(clientData.emailStatement ?? false);

      if(clientData.corporate){
        setIsCorporate(true);
      }else{
        setIsCorporate(false);
      }
      
      // Initialize custodial group dropdown
      const custodialGroupValue = clientData.custodialGroup || 1;
      setSelectedCustodialGroup(Number(custodialGroupValue));
    }
  }, [clientEditRawData, editingClient]);

  // Utility to parse date string to Date object (or null)
  const parseDate = (dateString) => {
    if (dateString) {
      const date = new Date(dateString);
      // Check if date is valid
      if (!isNaN(date)) {
        return date;
      }
    }
    return null;
  };

  // Reusable input handler
  const handleInput = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (field) => (date) => {
    setDates((prev) => ({ ...prev, [field]: date }));
  };


  const tabsRef = useRef(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const check = () => {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setAtStart(scrollLeft <= 5);
      setAtEnd(scrollLeft + clientWidth >= scrollWidth - 5);
    };
    check();
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const scrollBy = (dir = 1) => {
    const el = tabsRef.current;
    if (!el) return;
    const step = Math.max(120, Math.floor(el.clientWidth * 0.6));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="transactions-container">
    {/*}  <ToobarComponent />*/}
      <ClientIconRow   editingClientBool={editingClient==null ? false : true} onEditClick={handleEditClick} />
      <div className="tabs-wrapper">
        <button
          className="tab-scroll-btn left"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll left"
          disabled={atStart}
        >
          ‹
        </button>

        <Tabs>
          <TabList>
            <div ref={tabsRef} className="tabstrip" role="tablist">
              <Tab>Client Detailsx</Tab>
              <Tab>Contact Information</Tab>
              <Tab disabled={isCorporate}>Employment Information</Tab>
              <Tab>Dimensions</Tab>
              <Tab>Risk &amp; Accounts</Tab>
              <Tab>Signatories</Tab>
              <Tab>Contacts</Tab>
              <Tab>Join Account Holders</Tab>
              <Tab>Portfolio Model</Tab>
              <Tab>Reports</Tab>
              <Tab>KYC Details</Tab>
              <Tab>Edited Clients</Tab>
            </div>
          </TabList>

          <TabPanel>
            <Card className="shadow-lg">
              <CardContent className="space-y-4">
                <div className="inline-row">
                  {isCorporate ? (
                    <InLineOrderDetailsFields
                      name="Company  Name"
                      value={formData.name}
                      dataKey="name"
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                    />
                  ) : (
                    <InLineOrderDetailsDropdown
                      name="Title"
                      value={formData.salutationType}
                      options={salutationTypeOptions}
                      onSelect={handleSalutationTypeSelect}
                       disabled={!isEditing}
                    />
                  )}

                  <InLineOrderDetailsFields
                    name="Client number"
                    value={formData.clientNo}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="First Name"
                    value={formData.name}
                    dataKey="name"
                    placeholder=""
                    onInput={handleInput}
                      disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Asset Manager"
                    // No direct mapping, leave placeholder or map if "userID" is asset manager ID
                    placeholder="e.g. Asset Manager Name"
                    onInput={handleInput}
                  />
                </div>

                <div className="inline-row">
                  {isCorporate ? (
                    <InLineOrderDetailsFields
                      name="Registration Office"
                      value={formData.name2}
                      dataKey="name2"
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                    />
                  ) : (
                    <InLineOrderDetailsFields
                      name="Surname"
                      value={formData.name2}
                      dataKey="name2"
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                    />
                  )}

                  <InLineOrderDetailsDropdown
                    name="Custodial Group"
                    value={formData.custodialGroup}
                    options={custodialGroupOptions}
                    onSelect={handleCustodialGroupSelect}
                     disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Identification Type"
                    value={formData.identificationType}
                    placeholder=""
                    onInput={handleInput}
                     disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="VAT REG No"
                    value={formData.vatRegistrationNo}
                    placeholder=""
                    onInput={handleInput}
                     disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Identification No"
                    value={formData.identificationNo}
                    placeholder=""
                    onInput={handleInput}
                     disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="BP Number"
                    value={formData.bpNumber}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>

             

                <div className="inline-row">
                  <InLineDatePickerFields
                    name="Date of Birth"
                    value={dates.dateBirth}
                    onDateChange={handleDateChange("dateBirth")}
                    placeholder=""
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineDatePickerFields
                    name="Inception Date"
                    value={dates.inceptionDate}
                    onDateChange={handleDateChange("inceptionDate")}
                    placeholder=""
                    disabled={!isEditing}
                  />
                </div>
                
                <div className="inline-row">
                  <CheckBoxFields
                    name="Active"
                    checked={isActiveChecked}
                    onCheckedChange={setIsActiveChecked}
                  />

                  <CheckBoxFields
                    name="Upfront Fee"
                    checked={isUpfrontFeeChecked}
                    onCheckedChange={setIsUpfrontFeeChecked}
                  />

                  <CheckBoxFields
                    // Assuming 'VAT' checkbox relates to 'taxStatus'
                    name="VAT"
                    checked={isTaxStatusChecked} 
                    onCheckedChange={setIsTaxStatusChecked}
                  />

                  <CheckBoxFields
                    // Assuming 'W/Tax' relates to 'withholdingTaxStatus'
                    name="W/Tax"
                    checked={isWTaxChecked}
                    onCheckedChange={setIsWTaxChecked}
                  />

                  <CheckBoxFields
                    // Assuming 'Res. SH' relates to 'residentShareholdersTaxStatus'
                    name="Res. SH"
                    checked={isResSHChecked}
                    onCheckedChange={setIsResSHChecked}
                  />

                  <CheckBoxFields
                    name="Managed"
                    checked={isManagedChecked}
                    onCheckedChange={setIsManagedChecked}
                  />

                  <CheckBoxFields
                    name="Ledger fees"
                    checked={isLedgerFeesChecked}
                    onCheckedChange={setIsLedgerFeesChecked}
                  />

                  <CheckBoxFields
                    name="Send Sms"
                    checked={isSendSmsChecked}
                    onCheckedChange={setIsSendSmsChecked}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Special Instructions"
                    value={formData.specialInstructions}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
          </TabPanel>

          {/* =====================Contact Information================================= */}
          <TabPanel>
            <Card className="shadow-lg">
              <CardContent className="space-y-4">
                 <div className="card-divider">Contact Information</div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Phone Number"
                    value={formData.phoneNo}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Email Address"
                    value={formData.emailAddress}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Phone No(2)"
                    value={formData.phoneNo2}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Email Address(2)"
                    value={formData.emailAddress2}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    // Using phoneNo as mobile no. since a dedicated field for mobile is not in JSON
                    name="Mobile No."
                    value={formData.phoneNo} 
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Email Address(3)"
                    value={formData.emailAddress3}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Fax No."
                    value={formData.faxNo}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Email Address(4)"
                    value={formData.emailAddress4}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <CheckBoxFields
                    name="Hold Statement"
                    checked={isHoldStatementChecked}
                    onCheckedChange={setIsHoldStatementChecked}
                  />

                  <CheckBoxFields
                    name="Email Statement"
                    checked={isEmailStatementChecked}
                    onCheckedChange={setIsEmailStatementChecked}
                  />

                </div>
                            <div className="card-divider">Contact Address</div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Physical Address"
                    value={formData.physicalAddress}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Postal Address"
                    value={formData.postalAddress}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>

                                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Physical City"
                    value={formData.physicalCity}
                    options={physicalCityOptions}
                    onSelect={handlePhysicalCitySelect}
                    disabled={!isEditing}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal City"
                    value={formData.postalCity}
                    options={postalCityOptions}
                    onSelect={handlePostalCitySelect}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Physical Country"
                    value={formData.physicalCountry}
                    options={physicalCountryOptions}
                    onSelect={handlePhysicalCountrySelect}
                    disabled={!isEditing}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal Country"
                    value={formData.postalCountry}
                    options={postalCountryOptions}
                    onSelect={handlePostalCountrySelect}
                    disabled={!isEditing}
                  />
                </div>


              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
          </TabPanel>

          {/* =====================Employment Information================================= */}
          <TabPanel>
             <Card className="shadow-lg">
               <CardContent className="space-y-4">
                 {/* No fields mapped as all employer fields in JSON are empty strings, 
                 but keeping the structure for future data */}
                 <div className="inline-row">
                   <InLineOrderDetailsFields
                     name="Name"
                     value={editingClient?.employerName || ""}
                     placeholder="e.g. Employer Name"
                     onInput={handleInput}
                   />

                   <InLineOrderDetailsFields
                     name="Phone No."
                     value={editingClient?.employerPhoneNo || ""}
                     placeholder=""
                     onInput={handleInput}
                   />
                 </div>
                 {/* ... other employment fields can be mapped similarly ... */}
               </CardContent>
               <CardFooter className="flex justify-between"></CardFooter>
             </Card>
          </TabPanel>
          
          {/* =====================Dimensions================================= */}
          <TabPanel>
            <Card className="shadow-lg">
              <CardContent className="space-y-4">
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Dimension"
                    value={formData.dimension}
                    placeholder=""
                    onInput={handleInput}
                  />

                  <InLineOrderDetailsFields
                    name="Dimension (4)"
                    value={formData.dimension4}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Dimension (2)"
                    value={formData.dimension2}
                    placeholder=""
                    onInput={handleInput}
                  
                  />

                  <InLineOrderDetailsFields
                    name="Dimension (5)"
                    value={formData.dimension5}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Dimension (3)"
                    value={formData.dimension3}
                    placeholder=""
                    onInput={handleInput}
                  />

                  <InLineOrderDetailsFields
                    name="Dimension (6)"
                    value={formData.dimension6}
                    placeholder="e.g. ORD-2025-001"
                    onInput={handleInput}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
          </TabPanel>

         {/* =====================Risk Accounts================================= */}
          <TabPanel>
          <RiskAccounts counterpartyId={editingClient?.id} />
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}

             {/* Other Tab Panels left as original */}
              {/* =====================Signatories================================= */}
          <TabPanel>
          
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
            <h2>Risk &amp; Accounts</h2>
            <p>Risk profile, account types, and investment preferences.</p>
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
            <h2>Risk &amp; Accounts</h2>
            <p>Risk profile, account types, and investment preferences.</p>
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
            <h2>Risk &amp; Accounts</h2>
            <p>Risk profile, account types, and investment preferences.</p>
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
            <h2>Risk &amp; Accounts</h2>
            <p>Risk profile, account types, and investment preferences.</p>
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
            <h2>Risk &amp; Accounts</h2>
            <p>Risk profile, account types, and investment preferences.</p>
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
            <h2>Risk &amp; Accounts</h2>
            <p>Risk profile, account types, and investment preferences.</p>
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
        </Tabs>

        <button
          className="tab-scroll-btn right"
          onClick={() => scrollBy(1)}
          aria-label="Scroll right"
          disabled={atEnd}
        >
          ›
        </button>
      </div>
    </div>
  );
};

export default ClientEdit;