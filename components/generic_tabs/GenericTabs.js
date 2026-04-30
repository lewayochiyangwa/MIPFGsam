import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import "./GenericTabs.css";
import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { Label } from "@/components/ui/label";
import OrderDetailsFields from "../orders/OrderDetailsFields";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
import DropDownComponent from "../utils/DropDownComponent";
import OrderDetailsFieldsDropDown from "../orders/OrderDetailsFieldsDropDown";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import CheckBoxFields from "../orders/CheckBoxFields";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';

const GenericTabs = forwardRef(({ tabs, activeTab, setActiveTab, onCalculationDataChange, onOrderSaved, onOrderSaveComplete }, ref) => {
  // State for input fields
  const [amount, setAmount] = useState(10000);
  const [rate, setRate] = useState(10);
  const [yearLength, setYearLength] = useState(360);
  const [valueDate, setValueDate] = useState(new Date());
  const [maturityDate, setMaturityDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 365);
    return date;
  });
  const [tenor, setTenor] = useState(365);

  // Track if user is manually editing tenor or dates
  const isUpdatingFromTenor = useRef(false);
  const isUpdatingFromDates = useRef(false);

  // State for other fields
  const [exposure, setExposureInput] = useState(0);
  const [dealer, setDealerInput] = useState("");
  const [isHoldStatementChecked, setIsHoldStatementChecked] = useState(false);
  const [isPrescribedChecked, setIsPrescribedChecked] = useState(true);
  const [isSecuredChecked, setIsSecuredChecked] = useState(true);

  // State for API response data
  const [calculationData, setCalculationData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState("");

  // Get client params from Redux store
  const clientParamsState = useSelector((state) => state.clientparams);
  const discountTypeRawData = clientParamsState?.data?.DiscountType || [];
  const assetTypeRawData = clientParamsState?.data?.InstrumentType || [];

    const accountDetails = useSelector(state => state.accountdetails);
    const accountData = accountDetails.data;

  // Selection state
  const [selectedDiscount, setSelectedDiscount] = useState(9);
  const [selectedAssetType, setSelectedAsset] = useState(0);

  // Format dropdown options
  const discountTypeOptions = React.useMemo(() => {
    console.log("Mapping DiscountType for Dropdown:", discountTypeRawData);
    const formatted = discountTypeRawData.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    console.log("✅ Formatted Discount Options:", formatted);
    return formatted;
  }, [discountTypeRawData]);

  const assetTypeOptions = React.useMemo(() => {
    console.log("Mapping AssetType for Dropdown:", assetTypeRawData);
    const formatted = assetTypeRawData.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    console.log("✅ Formatted Asset Options:", formatted);
    return formatted;
  }, [assetTypeRawData]);

  // Calculate tenor in days based on dates
  const calculateTenor = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Ensure maturity date is not before value date
    if (end < start) return 0;
    
    const diffTime = end - start;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  // Update maturity date based on tenor (in days)
  const updateMaturityDateFromTenor = (newTenor) => {
    if (!valueDate || !newTenor || newTenor <= 0) return;
    
    isUpdatingFromTenor.current = true;
    
    const newMaturityDate = new Date(valueDate);
    newMaturityDate.setDate(newMaturityDate.getDate() + parseInt(newTenor));
    
    setMaturityDate(newMaturityDate);
    setValidationError(""); // Clear any validation errors
    
    console.log("Updated maturity date from tenor:", newMaturityDate);
  };

  // Validate maturity date is not before value date
  const validateMaturityDate = (vDate, mDate) => {
    if (!vDate || !mDate) return true;
    
    const valueDateTime = new Date(vDate).setHours(0, 0, 0, 0);
    const maturityDateTime = new Date(mDate).setHours(0, 0, 0, 0);
    
    return maturityDateTime >= valueDateTime;
  };

  // Update tenor when dates change (only if not updating from tenor input)
  useEffect(() => {
    if (isUpdatingFromTenor.current) {
      isUpdatingFromTenor.current = false;
      return;
    }
    
    isUpdatingFromDates.current = true;
    const calculatedTenor = calculateTenor(valueDate, maturityDate);
    setTenor(calculatedTenor);
    
    // Validate dates
    if (!validateMaturityDate(valueDate, maturityDate)) {
      setValidationError("Maturity date must be after value date");
    } else {
      setValidationError("");
    }
  }, [valueDate, maturityDate]);

  // Handlers
  const handleDiscountSelect = (newValue) => {
    setSelectedDiscount(Number(newValue));
    console.log("Selected Discount ID:", newValue);
  };

  const handleAssetTypeSelect = (newValue) => {
    setSelectedAsset(Number(newValue));
    console.log("Selected Asset Type ID:", newValue);
  };

  const amountInput = (e) => {
    setAmount(Number(e.target.value));
  };

  const rateInput = (e) => {
    setRate(Number(e.target.value));
  };

  const yearLengthInput = (e) => {
    setYearLength(Number(e.target.value));
  };

  const exposureInput = (e) => {
    setExposureInput(e.target.value);
  };

  const dealerInput = (e) => {
    setDealerInput(e.target.value);
  };

  const tenorInput = (e) => {
    const newTenor = Number(e.target.value);
    
    // Prevent negative or zero tenor
    if (newTenor <= 0) {
      setValidationError("Tenor must be greater than 0");
      return;
    }
    
    setTenor(newTenor);
    updateMaturityDateFromTenor(newTenor);
  };

  const handleValueDateChange = (date) => {
    if (!date) return;
    
    // Clear the updating flag if it was set
    isUpdatingFromDates.current = false;
    
    setValueDate(date);
    console.log("Value Date selected:", date);
    
    // Recalculate maturity date based on current tenor
    const newMaturityDate = new Date(date);
    newMaturityDate.setDate(newMaturityDate.getDate() + tenor);
    
    setMaturityDate(newMaturityDate);
    setValidationError("");
  };

  const handleMaturityDateChange = (date) => {
    if (!date) return;
    
    // Validate before setting
    if (!validateMaturityDate(valueDate, date)) {
      setValidationError("Maturity date must be after value date");
      // Prevent setting invalid date
      return;
    }
    
    isUpdatingFromDates.current = false;
    setMaturityDate(date);
    setValidationError("");
    console.log("Maturity Date selected:", date);
  };

  // API call function
  const orderListModalSave= async () => {
    // Don't make API call if dates are invalid
    if (!validateMaturityDate(valueDate, maturityDate)) {
      console.log("Skipping API call - invalid dates");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const requestBody = {
        accountID: accountData?.[0]?.id || 0,
        balancingAccountID: 0,
        valueDate: valueDate.toISOString(),
        maturityDate: maturityDate.toISOString(),
        rateType: 9,
        rate: rate,
        amount: amount,
        discountType: selectedDiscount,
        priceToValue: true,
        discountToYield: true,
        instrumentType: selectedAssetType,
        taxable: true,
        paymentType: 0,
        commissionRate: 0,
        paymentInstruction: "string",
        exposureName: "string",
        rolloverSourceDealID: 0,
        rolloverBalancePaymentType: 0,
        tradingCounterpart: "string",
        arrangementFeeRate: 0,
        prescribed: isPrescribedChecked,
        secured: isSecuredChecked,
        yearLength: yearLength,
        calculateOnly: false
      };

      console.log("Sending API request:", requestBody);

      const response = await fetch(getApiUrl(API_CONFIG.ORDERS.MMOrderCreate), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("API Response:", data);
      
      if (data.status === "Ok" && data.data && data.data.length > 0) {
        const calcData = data.data[0];
        setCalculationData(calcData);
        
        // ✅ Call the callback to pass data to parent component
        if (onCalculationDataChange) {
          console.log("📤 Passing calculation data to parent:", calcData);
          onCalculationDataChange(calcData);
        }
        
        // ✅ Call onOrderSaved to refresh the grid
        if (onOrderSaved) {
          console.log("📤 Calling onOrderSaved callback to refresh grid");
          await onOrderSaved();
        }
      } else {
        throw new Error(data.message || "Invalid response format");
      }
    } catch (err) {
      console.error("❌ API call failed:", err);
      setError(err.message);
      
      // ✅ Even on error, refresh the grid
      if (onOrderSaved) {
        console.log("📤 Calling onOrderSaved callback to refresh grid (after error)");
        await onOrderSaved();
      }
    } finally {
      setLoading(false);
      
      // ✅ Close the modal after success or error
      if (onOrderSaveComplete) {
        console.log("📤 Calling onOrderSaveComplete callback to close modal");
        onOrderSaveComplete();
      }
    }
  };

  // Expose orderListModalSave to parent component via ref
  useImperativeHandle(ref, () => ({
    orderListModalSave,
  }), [valueDate, maturityDate, rate, amount, selectedDiscount, selectedAssetType, yearLength, isPrescribedChecked, isSecuredChecked, onOrderSaved, onOrderSaveComplete]);

  // API call function
  const fetchCalculationData = async () => {
    // Don't make API call if dates are invalid
    if (!validateMaturityDate(valueDate, maturityDate)) {
      console.log("Skipping API call - invalid dates");
      return;
    }
    
    setLoading(true);
    setError(null);
    console.log("Fetching calculation data for account ID:", accountData?.[0]?.id);
    try {
      const requestBody = {
        accountID: accountData?.[0]?.id || 0,
        balancingAccountID: 0,
        valueDate: valueDate.toISOString(),
        maturityDate: maturityDate.toISOString(),
        rateType: 9,
        rate: rate,
        amount: amount,
        discountType: selectedDiscount,
        priceToValue: true,
        discountToYield: true,
        instrumentType: selectedAssetType,
        taxable: true,
        paymentType: 0,
        commissionRate: 0,
        paymentInstruction: "string",
        exposureName: "string",
        rolloverSourceDealID: 0,
        rolloverBalancePaymentType: 0,
        tradingCounterpart: "string",
        arrangementFeeRate: 0,
        prescribed: isPrescribedChecked,
        secured: isSecuredChecked,
        yearLength: yearLength,
        calculateOnly: true
      };

      console.log("Sending API request:", requestBody);

      const response = await fetch(getApiUrl(API_CONFIG.ORDERS.MMOrderCreate), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("API Response:", data);
      
      if (data.status === "Ok" && data.data && data.data.length > 0) {
        const calcData = data.data[0];
        setCalculationData(calcData);
        
        // ✅ Call the callback to pass data to parent component
        if (onCalculationDataChange) {
          console.log("📤 Passing calculation data to parent:", calcData);
          onCalculationDataChange(calcData);
        }
      } else {
        throw new Error(data.message || "Invalid response format");
      }
    } catch (err) {
      console.error("API call failed:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Effect to trigger API call when relevant fields change
  useEffect(() => {
    // Only trigger if we have all required fields and valid dates
    if (
      valueDate && 
      maturityDate && 
      validateMaturityDate(valueDate, maturityDate) && 
      rate > 0 && 
      amount > 0 && 
      yearLength > 0 &&
      tenor > 0
    ) {
      const timeoutId = setTimeout(() => {
        fetchCalculationData();
      }, 500); // Debounce to avoid too many API calls

      return () => clearTimeout(timeoutId);
    }
  }, [amount, rate, yearLength, valueDate, maturityDate, selectedDiscount, selectedAssetType, isPrescribedChecked, isSecuredChecked, tenor]);

  // Format currency function
  const formatCurrency = (value) => {
    if (value === null || value === undefined) return "—";
    return typeof value === "number" ? value.toFixed(2) : value;
  };

  // Format percentage function
  const formatPercentage = (value) => {
    if (value === null || value === undefined) return "—";
    return typeof value === "number" ? `${value.toFixed(4)}%` : value;
  };

  return (
    <div className="tabs">
      <Tabs>
        <TabList>
          <Tab>Deal Parameters</Tab>
          <Tab disabled>Rollover Parameters</Tab>
          <Tab>Calculation Results</Tab>
        </TabList>
        
        <TabPanel>
          <div className="space-y-4">
            <div className="inline-flex space-x-4">
              <InLineOrderDetailsFields
                name="Amount"
                placeholder=""
                value={amount}
                onInput={amountInput}
                type="number"
              />

              <InLineOrderDetailsDropdown
                name="Asset Type"
                value={selectedAssetType}
                options={assetTypeOptions}
                onSelect={handleAssetTypeSelect}
              />
            </div>

            <div className="inline-flex space-x-4">
              <div className="w-72"></div>
              <CheckBoxFields
                name="Prescribed"
                checked={isPrescribedChecked}
                onCheckedChange={setIsPrescribedChecked}
              />
            </div>

            <div className="inline-flex space-x-4">
              <InLineDatePickerFields
                name="Value Date"
                value={valueDate}
                onDateChange={handleValueDateChange}
              />
              <InLineOrderDetailsFields
                name="Exposure"
                placeholder=""
                value={exposure}
                onInput={exposureInput}
              />
            </div>

            <div className="inline-flex space-x-4">
              <InLineDatePickerFields
                name="Maturity Date"
                value={maturityDate}
                onDateChange={handleMaturityDateChange}
                minDate={valueDate}
              />
              <InLineOrderDetailsFields
                name="Tenor (Days)"
                placeholder=""
                value={tenor}
                onInput={tenorInput}
                type="number"
                min="1"
              />
            </div>

            <div className="inline-flex space-x-4">
              <InLineOrderDetailsFields
                name="Rate"
                placeholder=""
                value={rate}
                onInput={rateInput}
                type="number"
              />
              <InLineOrderDetailsFields
                name="Year Length"
                placeholder=""
                value={yearLength}
                onInput={yearLengthInput}
                type="number"
              />
            </div>

            <div className="inline-flex space-x-4">
              <InLineOrderDetailsDropdown
                name="Discount Type"
                value={selectedDiscount}
                options={discountTypeOptions}
                onSelect={handleDiscountSelect}
              />
              <InLineOrderDetailsFields
                name="Dealer"
                placeholder=""
                value={dealer}
                onInput={dealerInput}
              />
            </div>

            <div className="inline-flex space-x-4">
              <CheckBoxFields
                name="Requires Security"
                checked={isSecuredChecked}
                onCheckedChange={setIsSecuredChecked}
              />
            </div>

            {/* Validation message */}
            {validationError && (
              <div className="text-red-500 text-sm mt-2 font-semibold">
                ⚠️ {validationError}
              </div>
            )}

            {/* API Error */}
            {error && (
              <div className="text-red-500 text-sm mt-2">
                Error: {error}
              </div>
            )}
            {loading && (
              <div className="text-blue-500 text-sm mt-2">
                Calculating...
              </div>
            )}
          </div>
        </TabPanel>
        <TabPanel>
          <p>
            <b>Rollover Parameters</b>
          </p>
        </TabPanel>
        <TabPanel>
          <div className="details-grid">
            <h3 className="text-lg font-semibold mb-4">Calculation Results</h3>
            
            {loading && <div className="text-center py-4">Loading calculations...</div>}
            {error && <div className="text-red-500 py-4">Error: {error}</div>}
            
            {calculationData && !loading && (
              <>
                <OrderDetailsTexts2
                  name="Interest"
                  value={formatCurrency(calculationData.interest)}
                  name2="Yield Rate"
                  value2={formatPercentage(calculationData.yieldRate)}
                />
                <OrderDetailsTexts2
                  name="Discount"
                  value={formatCurrency(calculationData.discount)}
                  name2="Discount Rate"
                  value2={formatPercentage(calculationData.discountRate)}
                />
                <OrderDetailsTexts2
                  name="Maturity Value"
                  value={formatCurrency(calculationData.maturityValue)}
                  name2="Cost"
                  value2={formatPercentage(calculationData.cost)}
                />
                <OrderDetailsTexts2
                  name="Tax"
                  value={formatCurrency(calculationData.tax)}
                  name2="Effective Rate"
                  value2={formatPercentage(calculationData.effectiveRate)}
                />
                <OrderDetailsTexts2
                  name="VAT"
                  value={formatCurrency(calculationData.vat)}
                  name2="Net Maturity Value"
                  value2={formatCurrency(calculationData.netMaturityValue)}
                />
                <OrderDetailsTexts2
                  name="Arrangement Fee"
                  value={formatCurrency(calculationData.arrangementFee)}
                />
              </>
            )}
            
            {!calculationData && !loading && !error && (
              <div className="text-gray-500 text-center py-8">
                Enter deal parameters to see calculation results
              </div>
            )}
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
});

GenericTabs.displayName = 'GenericTabs';
export default GenericTabs;