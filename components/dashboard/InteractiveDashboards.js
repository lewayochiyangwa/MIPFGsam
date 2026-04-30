"use client";
import { useDispatch, useSelector } from "react-redux";
import React, { useState, useEffect } from "react";
import BarChartUsageExample from "./BarChartComponent";
import DonutChartUsageExample from "./DonutChartUsageExample";
import DonutChart_FundsUnderManagement from "./DonutChart_FundsUnderManagement";
import Table_FundsUnderManagement from "./Table_FundsUnderManagement";
import FundsUnderManagementDetailGrid from "./FundsUnderManagementDetailGrid";
import { DashboardHeader } from "./DashboardHeader";
import ChartLineLinear from "./ChartLineLinear";
import BubbleCharts from "./BubbleCharts";
import ChartLine_MaturitiesPlacements from "./ChartLine_MaturitiesPlacements";
import ChartLine_DepositsWithdrawals from "./ChartLine_DepositsWithdrawals";
import PieChart_CashMovementVV from "./PieChart_CashMovementVV";
import Table_CashMovementVV from "./Table_CashMovementVV";
import Table_Top5GainsAndLosses from "./Table_Top5GainsAndLosses";
import BarChart_ShareMovement from "./BarChart_ShareMovement";
import MaturityDataGrid from "./MaturityDataGrid";
import CashFlowForecastGrid from "./CashFlowForecastGrid";
import InLineDatePickerFields from "@/components/orders/InLineDatePickerFields";
import { Icon360 } from "@tabler/icons-react";
import { ExpandIcon, MoreHorizontalIcon, X } from "lucide-react";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';

//import DashboardStats from "./DashboardStats";
import { DashboardStats } from "@/components/dashboard/stats"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";

const InteractiveDashboards = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [cashMovementDate, setCashMovementDate] = useState(new Date());
  const [maturityAssetsDate, setMaturityAssetsDate] = useState(new Date());
  const [maturityLiabilitiesDate, setMaturityLiabilitiesDate] = useState(new Date());
  const [shareMovementDate, setShareMovementDate] = useState(new Date());
  const [fumDate, setFumDate] = useState(new Date());
  const [cashflowCompareDate, setCashflowCompareDate] = useState(new Date());
  const [expandedChart, setExpandedChart] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState(null);

  // ── FUM shared state (single fetch for all 3 FUM widgets) ─────────────────
  const [fumSums, setFumSums]       = useState(null);
  const [fumRows, setFumRows]       = useState([]);
  const [fumLoading, setFumLoading] = useState(false);
  const [fumError, setFumError]     = useState(null);

  const clientParamsState = useSelector((state) => state.clientparams);

  const currencyRawData = clientParamsState?.data?.Currency || [];

  const currencyOptions = React.useMemo(() => {
    const formatted = currencyRawData.map((item) => ({
      label: item.reason,
      value: item.id,
    }));
    console.log("✅ Formatted Currency Options:", formatted);
    return formatted;
  }, [currencyRawData]);

  // Default to USD currency on first load
  useEffect(() => {
    if (selectedCurrency === null && currencyRawData.length > 0) {
      const usdItem = currencyRawData.find(
        (item) => item.reason && item.reason.toUpperCase().includes("USD")
      );
      if (usdItem) setSelectedCurrency(Number(usdItem.id));
    }
  }, [currencyRawData]);

  const handleCurrencySelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCurrency(numericValue);
    console.log("🎯 Selected Currency ID:", numericValue);
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
  };

  // ── Single FUM fetch ───────────────────────────────────────────────────────
  React.useEffect(() => {
    const fetchFumData = async () => {
      setFumLoading(true);
      setFumError(null);
      try {
        const rawDate = fumDate || selectedDate;
        let targetDateStr;
        if (!rawDate) {
          targetDateStr = new Date().toISOString().split('T')[0] + ' 00:00:00';
        } else if (typeof rawDate === 'string') {
          targetDateStr = rawDate.split('T')[0] + ' 00:00:00';
        } else if (rawDate instanceof Date) {
          targetDateStr =
            new Date(rawDate.getTime() - rawDate.getTimezoneOffset() * 60000)
              .toISOString().split('T')[0] + ' 00:00:00';
        } else {
          targetDateStr = new Date().toISOString().split('T')[0] + ' 00:00:00';
        }

        console.log("*****************************");
          console.log(selectedDate);
          console.log(fumDate);
        console.log("*****************************");

        const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.FUNDS_UNDER_MANAGEMENT), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
         // body: JSON.stringify({ valueDate: targetDateStr, currencyID: selectedCurrency ?? 9 }),
          body: JSON.stringify({ valueDate: fumDate, currencyID: selectedCurrency ?? 9 }),
        });
        const result = await response.json();

        if (result.status === 'Ok' && result.data) {
          setFumSums(result.data.sums || null);
          setFumRows(result.data.rows || []);
        } else {
          setFumError(result.message || 'Failed to fetch FUM data');
        }
      } catch (err) {
        setFumError(err.message);
        console.error('Error fetching FUM data:', err);
      } finally {
        setFumLoading(false);
      }
    };

    fetchFumData();
  }, [fumDate, selectedDate, selectedCurrency]);

  const fetchTableData = async (chartName) => {
    setTableLoading(true);
    try {
      let data = [];

      if (chartName === "shareMovement") {
        const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.SHAREMOVEMENT));
        const result = await response.json();
        data = result.data || [];
      } else if (chartName === "totalClients") {
        const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.CLIENTDETAILS), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({})
        });
        const result = await response.json();
        data = (result.data || []).filter(item => item.counterpartyCategory && item.counterpartyCategory.trim() !== "");
      } else if (chartName === "sharePriceMovement") {
        const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.SHAREPRICEmovement));
        const result = await response.json();
        data = result.data || [];
      } else if (chartName === "depositsWithdrawals") {
        const d = selectedDate ? new Date(selectedDate) : new Date();
        const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
        const year = d.getFullYear();
        const month = d.getMonth();
        const last = new Date(year, month + 1, 0).getDate();
        const payload = {
          startDate: `01 ${monthNames[month]} ${year}`,
          endDate:   `${String(last).padStart(2, '0')} ${monthNames[month]} ${year}`,
        };
        const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.TRANSACTION), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        data = result.data || [];
      } else if (chartName === "maturitiesPlacements") {
        const endDate = selectedDate || new Date().toISOString().split('T')[0];
        const startDate = new Date(new Date(endDate).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const payload = {
          startDate: startDate,
          endDate: endDate,
          clientID: 1,
          showAll: false,
          groupByDate: "MaturityDate"
        };
        const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.MATURITIESCASHMOVEMENT), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        data = result.data || [];
      } else if (chartName === "cashMovementVV") {
        data = [];
      }

      setTableData(data);
    } catch (error) {
      console.error("Error fetching table data:", error);
      setTableData([]);
    } finally {
      setTableLoading(false);
    }
  };

  const openModal = (chartName) => {
    setExpandedChart(chartName);
    fetchTableData(chartName);
  };

  const closeModal = () => {
    setExpandedChart(null);
    setTableData([]);
  };

  return (
    <div className="w-full bg-gradient-to-br from-slate-50 to-slate-100 p-7">
     {/* <DashboardHeader onDateChange={handleDateChange} />
      <DashboardStats selectedDate={selectedDate} />*/}

    

      <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="min-h-0">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">
                  Client Information
                </h2>

              </div>
              <ExpandIcon
                className="text-slate-600 cursor-pointer hover:text-slate-800"
                size={16}
                onClick={() => openModal("totalClients")}
              />
            </div>
            <BarChartUsageExample />
          </div>

          {/* Chart 3 — Share Movement */}
          <div className="min-h-0">
            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2 relative z-20">
                <h2 className="text-base font-semibold text-slate-800">
                  Share Movement
                </h2>
                <div className="w-48 bg-white cursor-pointer ml-4">
                  <InLineDatePickerFields
                    name=""
                    onDateChange={(date) => setShareMovementDate(date)}
                    value={shareMovementDate || selectedDate}
                  />
                </div>
              </div>
              <ExpandIcon
                className="text-slate-600 cursor-pointer hover:text-slate-800"
                size={16}
                onClick={() => openModal("sharePriceMovement")}
              />
            </div>
            <BarChart_ShareMovement selectedDate={shareMovementDate || selectedDate} />
          </div>

        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Funds Under Management VALUATION — Donut Chart */}
          <div className="min-h-0">
            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2 relative z-20 flex-wrap">
                <h2 className="text-base font-semibold text-slate-800">
                  Funds Under Management VALUATION
                </h2>
                <div className="flex items-center gap-2 ml-4">
                  <div className="w-44">
                    <InLineDatePickerFields
                      name=""
                      onDateChange={(date) => setFumDate(date)}
                      value={fumDate || selectedDate}
                    />
                  </div>
                  <div className="w-36">
                    <InLineOrderDetailsDropdown
                      name="Currency"
                      value={selectedCurrency || ""}
                      options={currencyOptions}
                      onSelect={handleCurrencySelect}
                    />
                  </div>
                </div>
              </div>
              {/*<ExpandIcon
                className="text-slate-600 cursor-pointer hover:text-slate-800"
                size={16}
                onClick={() => openModal("fundsUnderManagement")}
              />*/}
            </div>
            <DonutChart_FundsUnderManagement
              sums={fumSums}
              loading={fumLoading}
              error={fumError}
            />
          </div>

          {/* Funds Under Management Summary — table */}
          <div className="min-h-0">
            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2 relative z-20">
                <h2 className="text-base font-semibold text-slate-800">
                  Funds Under Management Summary
                </h2>
              </div>
              {/*<ExpandIcon
                className="text-slate-600 cursor-pointer hover:text-slate-800"
                size={16}
                onClick={() => openModal("fundsUnderManagement")}
              />*/}
            </div>
            <Table_FundsUnderManagement
              sums={fumSums}
              loading={fumLoading}
              error={fumError}
            />
          </div>

          <div className="card-divider2">Funds Under Management Detailed</div>

          {/* Full-width detailed grid spanning both columns */}
          <div className="col-span-full">
            <FundsUnderManagementDetailGrid
              rows={fumRows}
              sums={fumSums}
              loading={fumLoading}
            />
          </div>

        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1 */}
          {/*<div className="min-h-0">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">
                  Share Movement
                </h2>

              </div>
              <ExpandIcon
                className="text-slate-600 cursor-pointer hover:text-slate-800"
                size={16}
                onClick={() => openModal("shareMovement")}
              />
            </div>
            <DonutChartUsageExample />
          </div>*/}
          {/* Chart 3 */}
          <div className="min-h-0">


            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">
                  Cash Movement
                </h2>

              </div>
              <div className="flex items-center gap-4">
                <div className="w-48 mt-[-5px]">
                  <InLineDatePickerFields
                    name=""
                    value={cashMovementDate || selectedDate}
                    onDateChange={(date) => setCashMovementDate(date)}
                  />
                </div>
                {/*<ExpandIcon
                  className="text-slate-600 cursor-pointer hover:text-slate-800"
                  size={16}
                  onClick={() => openModal("cashMovementVV")}
                />*/}
              </div>
            </div>
            <PieChart_CashMovementVV selectedDate={cashMovementDate || selectedDate} />
          </div>
          {/* Chart 2 */}
          <div className="min-h-0">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">
                  Cash Movement Data Table
                </h2>

              </div>
              {/*} <ExpandIcon
                className="text-slate-600 cursor-pointer hover:text-slate-800"
                size={16}
                onClick={() => openModal("cashMovementVVTable")}
              />*/}
            </div>
            <Table_CashMovementVV selectedDate={cashMovementDate || selectedDate} />
          </div>



        </div>
      </div>

      <div>
        <div id="inrow" className="flex flex-row gap-3 w-full [&>*]:flex-1 [&>*]:min-w-0">
          <div className="mt-5 bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">
                  Counters - Share Prices Top 5 Gains
                </h2>

              </div>
              <ExpandIcon
                className="text-slate-600 cursor-pointer hover:text-slate-800"
                size={16}
                onClick={() => openModal("top5Gains")}
              />
            </div>

            <Table_Top5GainsAndLosses category="Gain" />
          </div>

          <div className="mt-5 bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">
                  Counters - Share Prices Top 5 Losses
                </h2>

              </div>
              <ExpandIcon
                className="text-slate-600 cursor-pointer hover:text-slate-800"
                size={16}
                onClick={() => openModal("top5Losses")}
              />
            </div>

            <Table_Top5GainsAndLosses category="Loss" />
          </div>
        </div>
      </div>

       <div>
        <div id="inrow" className="flex flex-row gap-3 w-full [&>*]:flex-1 [&>*]:min-w-0">
          <div className="mt-5 bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2 relative z-20">
                <h2 className="text-base font-semibold text-slate-800">
                 Assets CashInFlow Forecast
                </h2>
                <div className="w-48 bg-white cursor-pointer ml-4">
                  <InLineDatePickerFields
                    name=""
                    value={cashflowCompareDate}
                    onDateChange={(date) => setCashflowCompareDate(date)}
                  />
                </div>
              </div>
            </div>
            <CashFlowForecastGrid selectedDate={cashflowCompareDate} />
          </div>

          <div className="mt-5 bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2 relative z-20">
                <h2 className="text-base font-semibold text-slate-800">
                  Liabilities CashFlowOutFlow Forecast
                </h2>
                <div className="w-48 bg-white cursor-pointer ml-4">
                  <InLineDatePickerFields
                    name=""
                    value={cashflowCompareDate}
                    onDateChange={(date) => setCashflowCompareDate(date)}
                  />
                </div>
              </div>

            </div>
            <MaturityDataGrid isAssets={true} selectedDate={cashflowCompareDate} />
          </div>
        </div>
      </div>

        <div>
        <div id="inrow" className="flex flex-row gap-3 w-full [&>*]:flex-1 [&>*]:min-w-0">
          <div className="mt-5 bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2 relative z-20">
                <h2 className="text-base font-semibold text-slate-800">
                  Maturity Assets
                </h2>
                <div className="w-48 bg-white cursor-pointer ml-4">
                  <InLineDatePickerFields
                    name=""
                    onDateChange={(date) => setMaturityAssetsDate(date)}
                    value={maturityAssetsDate || selectedDate}
                  />
                </div>
              </div>

            </div>
            <MaturityDataGrid isAssets={true} selectedDate={maturityAssetsDate || selectedDate} />
          </div>

          <div className="mt-5 bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2 relative z-20">
                <h2 className="text-base font-semibold text-slate-800">
                  Maturity Liabilities
                </h2>
                <div className="w-48 bg-white cursor-pointer ml-4">
                  <InLineDatePickerFields
                    name=""
                    onDateChange={(date) => setMaturityLiabilitiesDate(date)}
                    value={maturityLiabilitiesDate || selectedDate}
                  />
                </div>
              </div>

            </div>
            <MaturityDataGrid isAssets={false} selectedDate={maturityLiabilitiesDate || selectedDate} />
          </div>
        </div>
      </div>

      {/* Modal */}
      {expandedChart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-screen overflow-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-semibold text-slate-800">
                {expandedChart === "shareMovement" && "Share Movement"}
                {expandedChart === "totalClients" && "Total Clients"}
                {expandedChart === "sharePriceMovement" && "Share Price Movement"}
                {expandedChart === "top5Gains" && "Top 5 Gains"}
                {expandedChart === "top5Losses" && "Top 5 Losses"}
                {expandedChart === "cashMovementVV" && "Cash Movement VV"}
                {expandedChart === "cashMovementVVTable" && "Cash Movement VV Table"}
                {expandedChart === "fundsUnderManagement" && "Funds Under Management Valuation"}
              </h2>
              <button
                onClick={closeModal}
                className="text-slate-600 hover:text-slate-800 transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart Section */}
                <div className="lg:col-span-2">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">Chart</h3>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    {expandedChart === "shareMovement" && <DonutChartUsageExample />}
                    {expandedChart === "totalClients" && <BarChartUsageExample />}
                    {expandedChart === "sharePriceMovement" && <BubbleCharts />}
                    {expandedChart === "top5Gains" && <Table_Top5GainsAndLosses category="Gain" />}
                    {expandedChart === "top5Losses" && <Table_Top5GainsAndLosses category="Loss" />}
                    {expandedChart === "cashMovementVV" && <PieChart_CashMovementVV selectedDate={selectedDate} />}
                    {expandedChart === "cashMovementVVTable" && <Table_CashMovementVV selectedDate={cashMovementDate || selectedDate} />}
                    {expandedChart === "fundsUnderManagement" && <DonutChart_FundsUnderManagement selectedDate={fumDate || selectedDate} selectedCurrency={selectedCurrency} />}
                  </div>
                </div>

                {/* Data Table Section */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">Data</h3>
                  <div className="bg-slate-50 p-4 rounded-lg overflow-y-auto max-h-96">
                    {tableLoading ? (
                      <p className="text-slate-600 text-sm">Loading table data...</p>
                    ) : tableData.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-200">
                              {Object.keys(tableData[0]).map((key) => (
                                <th key={key} className="border border-slate-300 p-2 text-left font-semibold">
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tableData.map((row, idx) => (
                              <tr key={idx} className="hover:bg-slate-100">
                                {Object.values(row).map((value, colIdx) => (
                                  <td key={colIdx} className="border border-slate-300 p-2">
                                    {typeof value === 'object' ? JSON.stringify(value) : value}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-slate-600 text-sm">No data available</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveDashboards;
