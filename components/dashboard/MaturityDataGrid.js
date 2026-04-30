"use client";

import React, { useEffect, useState, useRef } from "react";
import DataGrid, {
  Column,
  ColumnChooser,
  ColumnFixing,
  FilterRow,
  SearchPanel,
  Selection,
  RequiredRule,
  Summary,
  TotalItem,
} from "devextreme-react/data-grid";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';

export default function MaturityDataGrid({ isAssets, selectedDate }) {
  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(true);
  const dataGridRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        let endDateStr = "";
        if (!selectedDate) {
          endDateStr = new Date().toISOString().split('T')[0];
        } else if (typeof selectedDate === 'string') {
          endDateStr = selectedDate.split('T')[0];
        } else if (selectedDate instanceof Date) {
          endDateStr = new Date(selectedDate.getTime() - (selectedDate.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        } else {
          endDateStr = new Date().toISOString().split('T')[0];
        }

        const [year, month] = endDateStr.split('-');
        const startDateStr = `${year}-${month}-01`;

        const payload = {
          startDate: startDateStr,
          endDate: endDateStr,
          assets: isAssets,
          liabilities: !isAssets
        };

        const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.MATURITIES), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        
        const result = await response.json();
        if (result.status === "Ok" && result.data) {
          setApiData(result.data);
        } else {
          setApiData([]);
        }
      } catch (err) {
        console.error("Error fetching maturities data:", err);
        setApiData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedDate, isAssets]);

  const StatusCell = (data) => {
    return data.value ? (
      <span className="text-green-600 font-bold">Yes</span>
    ) : (
       <span className="text-slate-500 font-bold">No</span>
    );
  };

  return (
    <div className="w-full relative min-h-[400px]">
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-70 z-10 flex items-center justify-center">
          <p>Loading...</p>
        </div>
      )}
      <DataGrid
        ref={dataGridRef}
        dataSource={apiData}
        keyExpr="dealID"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        style={{ fontSize: "12px" }}
        height={400}
      >
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />

        {/* Status column */}
        <Column
          dataField="confirmed"
          caption="Status"
          width={60}
          allowHiding={true}
          visible={true}
          cellRender={StatusCell}
          allowSorting={false}
        />

        {/* Hidden / key fields */}
        <Column dataField="dealID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="accountID" allowHiding={true} visible={false} />
        <Column dataField="instrumentID" allowHiding={true} visible={false} />

        {/* Deal identity */}
        <Column dataField="dealNo" caption="Deal No" width={100} allowHiding={true} visible={true}>
          <RequiredRule />
        </Column>
        <Column dataField="accountNo" caption="Account No" width={110} allowHiding={true} visible={true} />
        <Column dataField="currCode" caption="Currency" width={70} allowHiding={true} visible={true} />

        {/* Account / instrument info */}
        <Column dataField="accountTypeName" caption="Type" width={60} allowHiding={true} visible={true} />
        <Column dataField="instrumentTypeName" caption="Instrument" width={150} allowHiding={true} visible={true} />
        <Column dataField="rateTypeName" caption="Rate Type" width={80} allowHiding={true} visible={true} />

        {/* Counterparty */}
        <Column dataField="clientNo" caption="Client No" width={90} allowHiding={true} visible={false} />
        <Column dataField="counterpartyName" caption="Counterparty" width={130} allowHiding={true} visible={true} />
        <Column dataField="exposureName" caption="Exposure" width={110} allowHiding={true} visible={false} />
        <Column dataField="tradingCounterpart" caption="Trading Counterpart" width={140} allowHiding={true} visible={false} />

        {/* Financials */}
        <Column dataField="nominal" caption="Nominal" width={100} allowHiding={true} visible={true} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="nominalPercentage" caption="Nominal %" width={90} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
        <Column dataField="rate" caption="Rate (%)" width={75} allowHiding={true} visible={true} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="interest" caption="Interest" width={90} allowHiding={true} visible={true} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="maturityValue" caption="Maturity Value" width={110} allowHiding={true} visible={true} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="netMaturityValue" caption="Net Maturity Val" width={120} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="netAmount" caption="Net Amount" width={100} allowHiding={true} visible={true} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="price" caption="Price" width={90} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="baseCurrencyNominal" caption="Base Nominal" width={110} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="baseCurrencyMaturityValue" caption="Base Maturity Val" width={130} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="baseCurrencyNetAmount" caption="Base Net Amount" width={130} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="tax" caption="Tax" width={70} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="witholdingTax" caption="Withholding Tax" width={120} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="commission" caption="Commission" width={100} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="commissionPercentage" caption="Commission %" width={110} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
        <Column dataField="agentCommission" caption="Agent Commission" width={140} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="agentCommissionPercentage" caption="Agent Comm %" width={120} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
        <Column dataField="interestAccrued" caption="Interest Accrued" width={130} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="differentialInterest" caption="Diff. Interest" width={110} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="differentialInterestRate" caption="Diff. Interest Rate" width={140} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
        <Column dataField="maturityValuePercentage" caption="Maturity Val %" width={120} allowHiding={true} visible={false} dataType="number" format={{ type: "fixedPoint", precision: 3 }} />

        {/* Tenor / dates */}
        <Column dataField="tenor" caption="Tenor" width={65} allowHiding={true} visible={true} dataType="number" />
        <Column dataField="annum" caption="Annum" width={65} allowHiding={true} visible={false} dataType="number" />
        <Column dataField="daysToRun" caption="Days to Run" width={90} allowHiding={true} visible={true} dataType="number" />
        <Column dataField="investmentTenor" caption="Inv. Tenor" width={90} allowHiding={true} visible={false} dataType="number" />
        <Column dataField="valueDate" caption="Value Date" width={100} allowHiding={true} visible={true} dataType="date" format="dd/MM/yyyy" />
        <Column dataField="maturityDate" caption="Maturity Date" width={110} allowHiding={true} visible={true} dataType="date" format="dd/MM/yyyy" />
        <Column dataField="startDate" caption="Start Date" width={100} allowHiding={true} visible={false} dataType="date" format="dd/MM/yyyy" />
        <Column dataField="endDate" caption="End Date" width={100} allowHiding={true} visible={false} dataType="date" format="dd/MM/yyyy" />
        <Column dataField="maturitySettlementDate" caption="Maturity Sett. Date" width={150} allowHiding={true} visible={false} />

        {/* Flags / booleans */}
        <Column dataField="matured" caption="Matured" width={75} allowHiding={true} visible={true} dataType="boolean" />
        <Column dataField="rejected" caption="Rejected" width={75} allowHiding={true} visible={false} dataType="boolean" />
        <Column dataField="terminated" caption="Terminated" width={90} allowHiding={true} visible={false} dataType="boolean" />
        <Column dataField="rolledOver" caption="Rolled Over" width={90} allowHiding={true} visible={false} dataType="boolean" />
        <Column dataField="maturitySettled" caption="Mat. Settled" width={100} allowHiding={true} visible={false} dataType="boolean" />
        <Column dataField="maturitySettlementConfirmed" caption="Mat. Sett. Confirmed" width={160} allowHiding={true} visible={false} dataType="boolean" />
        <Column dataField="isDiscountToYield" caption="Discount to Yield" width={140} allowHiding={true} visible={false} dataType="boolean" />
        <Column dataField="isPriceToValue" caption="Price to Value" width={120} allowHiding={true} visible={false} dataType="boolean" />

        {/* Misc */}
        <Column dataField="status" caption="Status Code" width={90} allowHiding={true} visible={false} dataType="number" />
        <Column dataField="username" caption="User" width={90} allowHiding={true} visible={false} />
        <Column dataField="paymentTypeName" caption="Payment Type" width={120} allowHiding={true} visible={false} />
        <Column dataField="maturityPaymentTypeName" caption="Maturity Payment Type" width={170} allowHiding={true} visible={false} />
        <Column dataField="maturityPaymentReferenceNo" caption="Mat. Payment Ref" width={140} allowHiding={true} visible={false} />
        <Column dataField="maturityCounterpart" caption="Mat. Counterpart" width={140} allowHiding={true} visible={false} />

        {/* Dimensions (hidden by default — show if used) */}
        <Column dataField="dimensionName" caption="Dimension 1" width={110} allowHiding={true} visible={false} />
        <Column dataField="dimension2Name" caption="Dimension 2" width={110} allowHiding={true} visible={false} />
        <Column dataField="dimension3Name" caption="Dimension 3" width={110} allowHiding={true} visible={false} />
        <Column dataField="dimension4Name" caption="Dimension 4" width={110} allowHiding={true} visible={false} />
        <Column dataField="dimension5Name" caption="Dimension 5" width={110} allowHiding={true} visible={false} />

        <Summary>
          <TotalItem column="dealNo" summaryType="count" displayFormat="Total: {0}" />
          <TotalItem column="nominal" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} />
          <TotalItem column="interest" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} />
          <TotalItem column="maturityValue" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} />
          <TotalItem column="netAmount" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} />
        </Summary>
      </DataGrid>
    </div>
  );
}
