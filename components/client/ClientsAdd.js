import React, { useState, useEffect, useRef, useMemo } from "react";
import "./ClientList.css";
import "./ClientEdit.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
import InLineCheckFieldsFields4 from "../orders/InLineCheckFieldsFields4";
import InLineCheckFieldsFields from "../orders/InLineCheckFieldsFields";
import CheckBoxFields from "../orders/CheckBoxFields";
import ClientIconRow from "./ClientIconRow";
import RiskAccounts from "./RiskAccounts";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Label as ShadcnLabel } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import "./ClientsAdd.css";
import { useSelector } from "react-redux";
import { id } from "zod/v4/locales";
import { FaSave } from "react-icons/fa";
import { Label } from "recharts";

const ClientsAdd = ({
  editingClient,
  setShowClientEdit,
  setEditingClient,
  setShowClientsMain,
}) => {
  // Log props when component mounts
  useEffect(() => {
    console.log("📍 ClientsAdd component mounted");
    console.log("✅ Received props:", {
      setShowClientEdit: typeof setShowClientEdit,
      setEditingClient: typeof setEditingClient,
      setShowClientsMain: typeof setShowClientsMain,
    });
  }, []);
  const [formData, setFormData] = useState({
    clientNo: "",
    name: "",
    name2: "",
    identificationNo: "",
    identificationType: "",
    salutationType: "",
    dateOfBirth: "",
    inceptionDate: "",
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

  // Checkbox states
  const [isActiveChecked, setIsActiveChecked] = useState(false);
  const [isUpfrontFeeChecked, setIsUpfrontFeeChecked] = useState(false);
  // Renamed to match JSON and field name
  const [isTaxStatusChecked, setIsTaxStatusChecked] = useState(false); // Used for VAT (Tax Status)
  const [isWTaxChecked, setIsWTaxChecked] = useState(false); // Withholding Tax Status
  const [isResSHChecked, setIsResSHChecked] = useState(false); // Resident Shareholders Tax Status
  const [isManagedChecked, setIsManagedChecked] = useState(false); // Managed client
  const [isLedgerFeesChecked, setIsLedgerFeesChecked] = useState(false); // Ledger Fee
  const [isSendSmsChecked, setIsSendSmsChecked] = useState(false);
  const [isHoldStatementChecked, setIsHoldStatementChecked] = useState(false);
  const [isEmailStatementChecked, setIsEmailStatementChecked] = useState(false);

   const [isTransactionsChecked, setIsTransactionsChecked] = useState(false);
    const [isPortfolioChecked, setIsPortfolioChecked] = useState(false); 

  const [isEditing, setIsEditing] = useState(false);

  const clientParamsState = useSelector((state) => state.clientparams);

  const [selectedOption, setSelectedOption] = useState("option2");

  //===================Custodial Group Drop Down======================
  const [selectedCustodialGroup, setSelectedCustodialGroup] = useState(1);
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
        console.log("✅ Parsed CustodialGroup Array:", assetTypeArray);
      } catch (err) {
        // setError(err.message || "Unknown error occurred");
        console.error("❌ Error fetching CustodialGroup data:", err);
        setCustodialGroupRawData([]);
      } finally {
      }
    };

    fetchCustodialGroups();
  }, []);

  // Formating options for dropdown using useMemo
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

  //  dropdown selection
  const handleCustodialGroupSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCustodialGroup(numericValue);
    console.log("🎯 Selected Custodial Group ID:", numericValue);
  };

  //===================Custodial Group Drop Down ENDS!======================

  //================Control Client Type Field States Begin===============================
  const clientTypeState = useSelector(
    (state) => state.clientcreationtypeparams
  );
  const clientTypeRawData = clientTypeState?.data;
  //=================Control Client Type Field States End================================

  // Monitor editingClient prop changes
  useEffect(() => {
    console.log("🔔 editingClient prop changed in ClientsAdd:", editingClient);
  }, [editingClient]);

  const identificationTypeRawData =
    clientParamsState?.data?.IdentificationType || [];

  const identificationTypeRawData2 = identificationTypeRawData.filter(
    (item) => item.corporate === clientTypeRawData
  );

  const physicalCountryRawData = clientParamsState?.data?.Country || [];
  const physicalCityRawData = clientParamsState?.data?.City || [];

  const postalCountryRawData = clientParamsState?.data?.Country || [];
  const postalCityRawData = clientParamsState?.data?.City || [];
  const postalEmployerCountryRawData = clientParamsState?.data?.Country || [];

  //=====================Salutation Type=============================
  const [selectedSalutationType, setSelectedSalutationType] = useState(1);
  const salutationTypeRawData = clientParamsState?.data?.SalutationType || [];

  const salutationTypeOptions = React.useMemo(() => {
    console.log("Mapping SalutationType for Dropdown:", salutationTypeRawData);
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

  // Selection state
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

  const [selectedIdentificationType, setSelectedIdentificationType] =
    useState(1);

  const identificationTypeOptions = React.useMemo(() => {
    console.log(
      "Mapping IdentificationType for Dropdown:",
      identificationTypeRawData2
    );
    const formatted = identificationTypeRawData2.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    console.log("✅ Formatted IdentificationType Options:", formatted);
    return formatted;
  }, [identificationTypeRawData2]);

  //  dropdown selection
  const handleIdentificationTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedIdentificationType(numericValue);
    // Sync with formData
    setFormData((prev) => ({
      ...prev,
      identificationType: String(numericValue),
    }));
    console.log("🎯 Selected Identification Type ID:", numericValue);
  };

  // Format dropdown options
  const physicalCityOptions = React.useMemo(() => {
    console.log("Mapping PhysicalCity for Dropdown:", physicalCityRawData);
    const formatted = physicalCityRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Formatted PhysicalCity Options:", formatted);
    return formatted;
  }, [physicalCityRawData]);

  const handlePhysicalCitySelect = (newValue) => {
    setSelectedPhysicalCity(Number(newValue));
    console.log("Selected Physical City ID:", newValue);
  };

  const handlePostalCitySelect = (newValue) => {
    setSelectedPostalCity(Number(newValue));
    console.log("Selected Postal City ID:", newValue);
  };
  const handlePostalCountrySelect = (newValue) => {
    setSelectedPostalCountry(Number(newValue));
    console.log("Selected Postal Country ID:", newValue);
  };

  const handlePhysicalCountrySelect = (newValue) => {
    setSelectedPhysicalCountry(Number(newValue));
    console.log("Selected Physical Country ID:", newValue);
  };

  //==================Employer Handlers===============================
  const handleEmployerPhysicalCitySelect = (newValue) => {
    setSelectedEmployerPhysicalCity(Number(newValue));
    console.log("Selected Employer Physical City ID:", newValue);
  };

  const handleEmployerPostalCitySelect = (newValue) => {
    setSelectedEmployerPostalCity(Number(newValue));
    console.log("Selected Employer Postal City ID:", newValue);
  };
  const handleEmployerPostalCountrySelect = (newValue) => {
    setSelectedEmployerPostalCountry(Number(newValue));
    console.log("Selected Employer Postal Country ID:", newValue);
  };

  const handleEmployerPhysicalCountrySelect = (newValue) => {
    setSelectedEmployerPhysicalCountry(Number(newValue));
    console.log("Selected Employer Physical Country ID:", newValue);
  };

  const postalCityOptions = React.useMemo(() => {
    console.log("Mapping PostalCity for Dropdown:", postalCityRawData);
    const formatted = postalCityRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Formatted PostalCity Options:", formatted);
    return formatted;
  }, [postalCityRawData]);

  const physicalCountryOptions = React.useMemo(() => {
    console.log(
      "Mapping PhysicalCountry for Dropdown:",
      physicalCountryRawData
    );
    const formatted = physicalCountryRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Formatted PhysicalCountry Options:", formatted);
    return formatted;
  }, [physicalCountryRawData]);

  const postalCountryOptions = React.useMemo(() => {
    console.log("Mapping PostalCountry for Dropdown:", postalCountryRawData);
    const formatted = postalCountryRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Formatted PostalCountry Options:", formatted);
    return formatted;
  }, [postalCountryRawData]);

  //=====================Employer Options===============================
  const physicalEmployerCityOptions = React.useMemo(() => {
    console.log(
      "Mapping Employer PhysicalCity for Dropdown:",
      physicalCityRawData
    );
    const formatted = physicalCityRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Employer Physical City Options:", formatted);
    return formatted;
  }, [physicalCityRawData]);

  const postalEmployerCityOptions = React.useMemo(() => {
    console.log("Employer PostalCity for Dropdown:", postalCityRawData);
    const formatted = postalCityRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Employer Postal City Options:", formatted);
    return formatted;
  }, [postalCityRawData]);

  const physicalEmployerCountryOptions = React.useMemo(() => {
    console.log(
      " Employer PhysicalCountry for Dropdown:",
      physicalCountryRawData
    );
    const formatted = physicalCountryRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Employer Physical Country Options:", formatted);
    return formatted;
  }, [physicalCountryRawData]);

  const postalEmployerCountryOptions = React.useMemo(() => {
    console.log(
      "Employer PostalCountry for Dropdown:",
      postalEmployerCountryRawData
    );
    const formatted = postalEmployerCountryRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Employer Postal Country Options:", formatted);
    return formatted;
  }, [postalEmployerCountryRawData]);
  //===================================================

  const handleEditClick = () => {
    // Toggle or explicitly set isEditing to true when the edit icon is clicked
    setIsEditing(true);
    console.log("ClientEdit: Entering Edit Mode.");
  };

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

  // When parent passes editingClient, populate local form state
  useEffect(() => {
    if (editingClient) {
      console.log("xxxeditingClient received in ClientEdit:", editingClient);
      setFormData({
        clientNo: editingClient.clientNo || "",
        name: editingClient.name || "",
        name2: editingClient.name2 || "",
        identificationNo: editingClient.identificationNo || "",
        inceptionDate: editingClient.inceptionDate || "",
        dateOfBirth: editingClient.dateOfBirth || "",
        // Use the friendly name if available, otherwise fallback to the ID
        identificationType:
          editingClient.identificationTypeName ||
          String(editingClient.identificationType) ||
          "",
        custodialGroupName: editingClient.custodialGroupName || "",
        vatRegistrationNo: editingClient.vatRegistrationNo || "",
        bpNumber: editingClient.bpNumber || "",
        specialInstructions: editingClient.specialInstructions || "",
        // Contact Info
        phoneNo: editingClient.phoneNo || "",
        phoneNo2: editingClient.phoneNo2 || "",
        faxNo: editingClient.faxNo || "",
        emailAddress: editingClient.emailAddress || "",
        emailAddress2: editingClient.emailAddress2 || "",
        emailAddress3: editingClient.emailAddress3 || "",
        emailAddress4: editingClient.emailAddress4 || "",
        // Address Info
        physicalAddress: [
          editingClient.physicalAddress,
          editingClient.physicalAddress2,
          editingClient.physicalAddress3,
        ]
          .filter(Boolean)
          .join(", "),
        postalAddress: [
          editingClient.postalAddress,
          editingClient.postalAddress2,
          editingClient.postalAddress3,
        ]
          .filter(Boolean)
          .join(", "),
        // Dimensions
        dimension:
          editingClient.dimensionName || String(editingClient.dimension) || "",
        dimension2:
          editingClient.dimension2Name ||
          String(editingClient.dimension2) ||
          "",
        dimension3:
          editingClient.dimension3Name ||
          String(editingClient.dimension3) ||
          "",
        dimension4:
          editingClient.dimension4Name ||
          String(editingClient.dimension4) ||
          "",
        dimension5:
          editingClient.dimension5Name ||
          String(editingClient.dimension5) ||
          "",
        dimension6: "", // No direct map in JSON
      });

      // Set Dates
      setDates({
        dateBirth: parseDate(editingClient.dateOfBirth),
        inceptionDate: parseDate(editingClient.inceptionDate),
      });

      // Set Checkboxes based on boolean values
      setIsActiveChecked(editingClient.active ?? false);
      setIsUpfrontFeeChecked(editingClient.upfrontFee ?? false);
      setIsTaxStatusChecked(editingClient.taxStatus ?? false); // Mapped to VAT field
      setIsWTaxChecked(editingClient.withholdingTaxStatus ?? false);
      setIsResSHChecked(editingClient.residentShareholdersTaxStatus ?? false);
      setIsManagedChecked(editingClient.managed ?? false);
      setIsLedgerFeesChecked(editingClient.ledgerFee ?? false);
      setIsSendSmsChecked(editingClient.sendSMS ?? false);
      setIsHoldStatementChecked(editingClient.holdStatement ?? false);
      setIsEmailStatementChecked(editingClient.emailStatement ?? false);

      // Initialize identification type dropdown
      const idTypeValue = editingClient.identificationType || 1;
      setSelectedIdentificationType(Number(idTypeValue));
    }
  }, [editingClient]);

  // Utility to map salutationType to a Title string
  const getTitleDisplay = (salutationType) => {
    switch (salutationType) {
      case 1:
        return "MR"; // Assuming 1 maps to MR
      default:
        return "";
    }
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
  // Add this function to your ClientsAdd component
  const handleSaveClient = async () => {
    try {
      // Prepare the data according to your JSON structure
      const clientData = {
        // Basic Info
        clientNo: formData.clientNo,
        name: formData.name,
        name2: formData.name2,
        name3: formData.name3 || "",
        corporate: false, // Set based on your needs
        salutationType: 0, // Map from your title field
        dateOfBirth: dates.dateBirth ? dates.dateBirth.toISOString() : null,
        industryType: 0,
        registrationOffice: "",
        vatRegistrationNo: formData.vatRegistrationNo,
        bpNumber: formData.bpNumber,

        // Tax Status
        taxStatus: isTaxStatusChecked,
        withholdingTaxStatus: isWTaxChecked,
        residentShareholdersTaxStatus: isResSHChecked,

        // Identification
        identificationType: parseInt(formData.identificationType) || 0,
        identificationNo: formData.identificationNo,
        agentID: 0,
        custodialID: 0,
        counterpartyType: 0,
        custodialGroup: 0,

        // Dates
        inceptionDate: dates.inceptionDate
          ? dates.inceptionDate.toISOString()
          : null,
        specialInstructions: formData.specialInstructions,

        // Bank Info (you'll need to add these fields to your form)
        bankID: 0,
        branchID: 0,
        bankAccountType: 0,
        bankAccountNo: "",
        bankAccountName: "",

        // Physical Address
        physicalAddress: formData.physicalAddress,
        physicalAddress2: formData.physicalAddress2 || "",
        physicalAddress3: formData.physicalAddress3 || "",
        physicalCity: 0,
        physicalCountry: 0,

        // Postal Address
        postalAddress: formData.postalAddress,
        postalAddress2: formData.postalAddress2 || "",
        postalAddress3: formData.postalAddress3 || "",
        postalCity: 0,
        postalCountry: 0,

        // Contact Info
        phoneNo: formData.phoneNo,
        phoneNo2: formData.phoneNo2,
        phoneNo3: "",
        faxNo: formData.faxNo,

        // Employer Info (you'll need to add these fields)
        employerName: "",
        employerPhysicalAddress: "",
        employerPhysicalAddress2: "",
        employerPhysicalAddress3: "",
        employerPhysicalCity: 0,
        employerPhysicalCountry: 0,
        employerPostalAddress: "",
        employerPostalAddress2: "",
        employerPostalAddress3: "",
        employerPostalCity: 0,
        employerPostalCountry: 0,
        employerPhoneNo: "",
        employerPhoneNo2: "",
        employerFaxNo: "",

        // Email Info
        emailAddress: formData.emailAddress,
        emailAddress2: formData.emailAddress2,
        emailAddress3: formData.emailAddress3,
        emailAddress4: formData.emailAddress4,
        emailStatement: isEmailStatementChecked,
        holdStatement: isHoldStatementChecked,

        // Dimensions
        dimension: formData.dimension,
        dimension2: formData.dimension2,
        dimension3: formData.dimension3,
        dimension4: formData.dimension4,
        dimension5: formData.dimension5,

        // Limits
        creditLimit: 0,
        debitLimit: 0,
        settlementLimit: 0,

        // Status Flags
        active: isActiveChecked,
        clientID: editingClient?.clientID || 0,
        update: !!editingClient, // true if editing, false if new
        delete: false,
        upfrontFee: isUpfrontFeeChecked,
        gratuityEmployerID: 0,
        incomeTaxNo: "",
        managedClient: isManagedChecked,
        ledgerFee: isLedgerFeesChecked,
        fundAdmin: 0,
        clientGroup: 0,
        isFundAdmin: false,
        sendSMS: isSendSmsChecked,
      };

      console.log("Saving client data:", clientData);

      const response = await fetch(
        "https://localhost:44356/api/client/CreateUpdate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(clientData),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Client saved successfully:", result);

      // Show success message or redirect
      alert("Client saved successfully!");

      // Reset form or navigate away
      if (setShowClientEdit) {
        setShowClientEdit(false);
      }
      if (setEditingClient) {
        setEditingClient(null);
      }

      return result;
    } catch (error) {
      console.error("Error saving client:", error);
      alert("Error saving client: " + error.message);
    }
  };

  // Handle client data received from search
  const handleClientDataReceived = (clientData) => {
    console.log("📥 ClientsAdd received client data from search:", clientData);
    setEditingClient(clientData);
    setShowClientEdit(true);
    setShowClientsMain(false);
  };

  return (
    <div className="transactions-container">
      <ClientIconRow
        onSaveClient={handleSaveClient}
        onEditClick={handleEditClick}
        editingClientBool={editingClient == null ? false : true}
        setEditingClient={setEditingClient}
        setShowClientEdit={setShowClientEdit}
        setShowClientsMain={setShowClientsMain}
        onClientDataReceived={handleClientDataReceived}
      />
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
              <Tab>Client Details</Tab>
              <Tab>Contact Information</Tab>
              <Tab disabled={clientTypeRawData}>Employment Information</Tab>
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
                  {clientTypeRawData ? (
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
                      value={selectedSalutationType}
                      options={salutationTypeOptions}
                      onSelect={handleSalutationTypeSelect}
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
                  {clientTypeRawData ? (
                    <InLineOrderDetailsDropdown
                      name="Identification Type"
                      value={selectedIdentificationType}
                      options={identificationTypeOptions}
                      onSelect={handleIdentificationTypeSelect}
                    />
                  ) : (
                    <InLineOrderDetailsFields
                      name="First Name"
                      value={formData.name}
                      dataKey="name"
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                    />
                  )}
                  <InLineOrderDetailsFields
                    name="Asset Manager"
                    // No direct mapping, leave placeholder or map if "userID" is asset manager ID
                    placeholder="e.g. Asset Manager Name"
                    onInput={handleInput}
                  />
                </div>

                <div className="inline-row">
                  {clientTypeRawData ? (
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
                    value={selectedCustodialGroup}
                    options={custodialGroupOptions}
                    onSelect={handleCustodialGroupSelect}
                  />
                </div>

                <div className="inline-row">
                  {clientTypeRawData ? (
                    <InLineOrderDetailsFields
                      name="Income Tax No"
                      value={formData.identificationNo}
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                    />
                  ) : (
                    <InLineOrderDetailsDropdown
                      name="Identification Type"
                      value={selectedIdentificationType}
                      options={identificationTypeOptions}
                      onSelect={handleIdentificationTypeSelect}
                    />
                  )}

                  <InLineOrderDetailsFields
                    name="VAT REG No"
                    value={formData.vatRegistrationNo}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  {clientTypeRawData ? (
                    <InLineDatePickerFields
                      name="Registration Date"
                      value={formData.dateOfBirth}
                      onDateChange={handleDateChange("dateBirth")}
                      placeholder=""
                      disabled={!isEditing}
                    />
                  ) : (
                    <InLineOrderDetailsFields
                      name="Identification No"
                      value={formData.identificationNo}
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                    />
                  )}

                  <InLineOrderDetailsFields
                    name="BP Number"
                    value={formData.bpNumber}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>

                <div className="inline-row">
                  {clientTypeRawData ? null : (
                    <InLineDatePickerFields
                      name="Date of Birth"
                      value={formData.dateOfBirth}
                      onDateChange={handleDateChange("dateBirth")}
                      placeholder=""
                      disabled={!isEditing}
                    />
                  )}
                </div>

                <div className="inline-row">
                  <InLineDatePickerFields
                    name="Inception Date"
                    value={formData.inceptionDate}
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
                    value={selectedPhysicalCity}
                    options={physicalCityOptions}
                    onSelect={handlePhysicalCitySelect}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal City"
                    value={selectedPostalCity}
                    options={postalCityOptions}
                    onSelect={handlePostalCitySelect}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Physical Country"
                    value={selectedPhysicalCountry}
                    options={physicalCountryOptions}
                    onSelect={handlePhysicalCountrySelect}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal Country"
                    value={selectedPostalCountry}
                    options={postalCountryOptions}
                    onSelect={handlePostalCountrySelect}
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
                <div className="card-divider">Employer Information</div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Name"
                    value={editingClient?.employerName || ""}
                    placeholder=""
                    onInput={handleInput}
                  />

                  <InLineOrderDetailsFields
                    name="Phone No."
                    value={editingClient?.employerPhoneNo || ""}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Fax"
                    value={editingClient?.employerName || ""}
                    placeholder=""
                    onInput={handleInput}
                  />

                  <InLineOrderDetailsFields
                    name="Phone No2."
                    value={editingClient?.employerPhoneNo || ""}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>
                <div className="card-divider2">Contact Address</div>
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
                    value={selectedEmployerPhysicalCity}
                    options={physicalEmployerCityOptions}
                    onSelect={handleEmployerPhysicalCitySelect}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal City"
                    value={selectedEmployerPostalCity}
                    options={postalEmployerCityOptions}
                    onSelect={handleEmployerPostalCitySelect}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Physical Country"
                    value={selectedEmployerPhysicalCountry}
                    options={physicalEmployerCountryOptions}
                    onSelect={handleEmployerPhysicalCountrySelect}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal Country"
                    value={selectedEmployerPostalCountry}
                    options={postalEmployerCountryOptions}
                    onSelect={handleEmployerPostalCountrySelect}
                  />
                </div>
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
          <TabPanel>Signatories</TabPanel>
          {/* ... and so on for the remaining tabs ... */}
          {/* =====================Contacts================================= */}

          <TabPanel>Contacts</TabPanel>
          {/* =====================Joint Account================================= */}
          <TabPanel>joint account</TabPanel>
          {/* =====================Joint Account================================= */}
          <TabPanel>Portfolio Model</TabPanel>
          {/* =====================Reports================================= */}
          <TabPanel>
            <div className="space-y-4 w-full">
              <div className="card-divider3">Reports</div>{" "}
              <div className="inline-row">
                <div className="w-1/3">
                  <InLineDatePickerFields
                    name="Value Date"
                    value={dates.dateBirth}
                    onDateChange={handleDateChange("dateBirth")}
                    disabled={!isEditing}
                  />
                </div>

                <div className="w-20">
                  <ShadcnButton
                    size="sm"
                    variant="secondary"
                    className="hover:bg-blue-300 text-black"
                  >
                    <FaSave className="w-4 h-4 mr-2" /> Client Details
                  </ShadcnButton>
                </div>
              </div>
              {/* Start Date + Buttons - now vertical */}
              <div className="space-y-3">
                <div className="inline-row">
                  <InLineDatePickerFields
                    name="Start Date"
                    value={dates.inceptionDate}
                    onDateChange={handleDateChange("inceptionDate")}
                    disabled={!isEditing}
                  />

                  <div className="ml-10 space-x-2">
                    <ShadcnButton
                      size="sm"
                      variant="secondary"
                      className="hover:bg-blue-300 text-black"
                    >
                      <FaSave className="w-4 h-4 mr-2" /> Client Portfolio
                    </ShadcnButton>

                    <ShadcnButton
                      size="sm"
                      variant="secondary"
                      className="hover:bg-blue-300 text-black"
                    >
                      <FaSave className="w-4 h-4 mr-2" /> Consolidated Portfolio
                    </ShadcnButton>

                    <ShadcnButton
                      size="sm"
                      variant="secondary"
                      className="hover:bg-blue-300 text-black"
                    >
                      <FaSave className="w-4 h-4 mr-2" /> Target Analysis
                    </ShadcnButton>
                  </div>
                </div>
              </div>
              <div className="inline-row">
                <div className="w-1/3">
                  <InLineDatePickerFields
                    name="End Date"
                    value={dates.dateBirth}
                    onDateChange={handleDateChange("dateBirth")}
                    disabled={!isEditing}
                  />
                </div>

                <div className="w-20">
                  <ShadcnButton
                    size="sm"
                    variant="secondary"
                    className="hover:bg-blue-300 text-black"
                  >
                    <FaSave className="w-4 h-4 mr-2" />
                    Sector Target Analysis
                  </ShadcnButton>
                </div>
              </div>
              <div className="space-y-3">
                <div className="inline-row">
                  <InLineDatePickerFields
                    name="Currency"
                    value={dates.inceptionDate}
                    onDateChange={handleDateChange("inceptionDate")}
                    disabled={!isEditing}
                  />

                  <div className="ml-10 space-x-2">
                    <ShadcnButton
                      size="sm"
                      variant="secondary"
                      className="hover:bg-blue-300 text-black"
                    >
                      <FaSave className="w-4 h-4 mr-2" /> Consolidated Statement
                    </ShadcnButton>

                    <ShadcnButton
                      size="sm"
                      variant="secondary"
                      className="hover:bg-blue-300 text-black"
                    >
                      <FaSave className="w-4 h-4 mr-2" />
                      Month End Reports
                    </ShadcnButton>
                  </div>
                </div>
              </div>
              <div className="card-divider3">Email Statement</div>
              <div className="inline-row items-center">
                {" "}
                {/* Add items-center if needed for vertical alignment */}
                <ShadcnLabel className="text-xs">
                  Select Portfolio Type
                </ShadcnLabel>
                <InLineCheckFieldsFields4
                  value={selectedOption}
                  onValueChange={setSelectedOption}
                  option1Label="Equities"
                  option1Value="Equities"
                  option2Label="Money Market"
                  option2Value="MoneyMarket"
                  option3Label="Unit Trusts"
                  option3Value="unittrust"
                  option4Label="Consolidated"
                  option4Value="consolidated"
                />

                    <InLineCheckFieldsFields
                  name="Transactions"
                  checked={isTransactionsChecked}
                  name2="Portfolio"
                  checked2={isPortfolioChecked}
                />
              </div>
            </div>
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

export default ClientsAdd;
