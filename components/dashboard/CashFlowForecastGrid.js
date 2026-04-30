"use client";

import React, { useEffect, useState, useRef } from "react";
import DataGrid, {
  Column,
  ColumnChooser,
  ColumnFixing,
  FilterRow,
  SearchPanel,
  Selection,
  Summary,
  TotalItem,
} from "devextreme-react/data-grid";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';

function toDateStr(value) {
  if (!value) return new Date().toISOString().split('T')[0];
  if (typeof value === 'string') return value.split('T')[0];
  if (value instanceof Date)
    return new Date(value.getTime() - value.getTimezoneOffset() * 60000)
      .toISOString().split('T')[0];
  return new Date().toISOString().split('T')[0];
}

export default function CashFlowForecastGrid({ selectedDate }) {
  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(true);
  const dataGridRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const endDateStr = toDateStr(selectedDate);
        const [year, month] = endDateStr.split('-');
        const startDateStr = `${year}-${month}-01`;

        const payload = {
          startDate: startDateStr + 'T00:00:00.000Z',
          endDate:   endDateStr   + 'T00:00:00.000Z',
        };

        const response = await fetch(
          getApiUrl(API_CONFIG.ANALYTICS.CASHFLOW_FORECAST_DATA),
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        );

        const result = await response.json();
        if (result.status === 'Ok' && result.data) {
          setApiData(result.data);
        } else {
          setApiData([]);
        }
      } catch (err) {
        console.error('Error fetching CashFlow Forecast data:', err);
        setApiData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedDate]);

  return (
    <div className="w-full relative min-h-100">
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-70 z-10 flex items-center justify-center">
          <p>Loading...</p>
        </div>
      )}
      <DataGrid
        ref={dataGridRef}
        dataSource={apiData}
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        style={{ fontSize: '12px' }}
        height={400}
      >
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />

        <Column dataField="counterparty"      caption="Counterparty"       width={200} allowHiding={true} visible={true} />
        <Column dataField="instrumentType"    caption="Instrument Type"    width={130} allowHiding={true} visible={true} />
        <Column dataField="investmentIndustry" caption="Industry"          width={120} allowHiding={true} visible={true} />
        <Column dataField="investmentType"    caption="Investment Type"    width={120} allowHiding={true} visible={true} />

        <Column dataField="price"             caption="Price"              width={110} allowHiding={true} visible={true}  dataType="number" format={{ type: 'fixedPoint', precision: 2 }} />
        <Column dataField="interest"          caption="Interest"           width={110} allowHiding={true} visible={true}  dataType="number" format={{ type: 'fixedPoint', precision: 2 }} />
        <Column dataField="cashFlow"          caption="Cash Flow"          width={120} allowHiding={true} visible={true}  dataType="number" format={{ type: 'fixedPoint', precision: 2 }} />
        <Column dataField="cashFlowIn"        caption="Cash Flow In"       width={120} allowHiding={true} visible={true}  dataType="number" format={{ type: 'fixedPoint', precision: 2 }} />
        <Column dataField="cashFlowOut"       caption="Cash Flow Out"      width={120} allowHiding={true} visible={true}  dataType="number" format={{ type: 'fixedPoint', precision: 2 }} />

        <Column dataField="daysBeforeMaturity" caption="Days to Maturity"  width={120} allowHiding={true} visible={true}  dataType="number" />

        <Column dataField="valueDate"         caption="Value Date"         width={110} allowHiding={true} visible={true}  dataType="date" format="dd/MM/yyyy" />
        <Column dataField="cashFlowDate"      caption="Cash Flow Date"     width={120} allowHiding={true} visible={true}  dataType="date" format="dd/MM/yyyy" />
        <Column dataField="startDate"         caption="Start Date"         width={110} allowHiding={true} visible={false} dataType="date" format="dd/MM/yyyy" />
        <Column dataField="endDate"           caption="End Date"           width={110} allowHiding={true} visible={false} dataType="date" format="dd/MM/yyyy" />

        <Summary>
          <TotalItem column="counterparty"  summaryType="count" displayFormat="Total: {0}" />
          <TotalItem column="price"         summaryType="sum" valueFormat={{ type: 'fixedPoint', precision: 2 }} />
          <TotalItem column="interest"      summaryType="sum" valueFormat={{ type: 'fixedPoint', precision: 2 }} />
          <TotalItem column="cashFlow"      summaryType="sum" valueFormat={{ type: 'fixedPoint', precision: 2 }} />
          <TotalItem column="cashFlowIn"    summaryType="sum" valueFormat={{ type: 'fixedPoint', precision: 2 }} />
          <TotalItem column="cashFlowOut"   summaryType="sum" valueFormat={{ type: 'fixedPoint', precision: 2 }} />
        </Summary>
      </DataGrid>
    </div>
  );
}
