"use client";

import React, { useRef } from "react";
import DataGrid, {
  Column,
  ColumnFixing,
  FilterRow,
  SearchPanel,
  Selection,
  Summary,
  TotalItem,
  HeaderFilter,
  Scrolling,
} from "devextreme-react/data-grid";

// ── number formatter ──────────────────────────────────────────────────────────
const numFmt = { type: "fixedPoint", precision: 2 };

// ── Custom header cell — blue background, white bold text ─────────────────────
const headerCellRender = (data: any) => (
  <span style={{ fontWeight: 700, color: "#fff" }}>{data.column.caption}</span>
);

// ── component ─────────────────────────────────────────────────────────────────
interface FumSums {
  moneyMarketPrescribedTotal:   number;
  moneyMarketUnPrescribedTotal: number;
  equityTotal:                   number;
  propertyTotal:                 number;
  bondPrescribedTotal:           number;
  bondUnprescribedTotal:         number;
  cashTotal:                     number;
}

interface Props {
  rows?:    any[];
  sums?:    FumSums | null;
  loading?: boolean;
}

const calculateCustomSummary = (options: any) => {
  if (options.name === "totalValuationSum") {
    if (options.summaryProcess === "start") {
      options.totalValue = 0;
    } else if (options.summaryProcess === "calculate") {
      const row = options.value;
      options.totalValue +=
        (row.equityValue ?? 0) +
        (row.moneyMarketPrescribedValue ?? 0) +
        (row.moneyMarketUnPrescribedValue ?? 0) +
        (row.bondValuePrescribed ?? 0) +
        (row.bondValueUnprescribed ?? 0) +
        (row.propertyValue ?? 0) +
        (row.cashValue ?? 0);
    }
  }
};

const FundsUnderManagementDetailGrid = ({ rows = [], sums, loading }: Props) => {
  const gridRef = useRef<DataGrid>(null);

  return (
    <div className="fum-detail-wrapper w-full mt-1">
      <p className="text-[#1f6fbf] text-xs italic font-semibold px-1 pb-1">
        FUM – Detailed
      </p>

      <div className="relative">
        {loading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 z-10 flex items-center justify-center rounded">
            <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-400" />
          </div>
        )}

        <DataGrid
          ref={gridRef}
          dataSource={rows}
          showBorders={true}
          showRowLines={true}
          showColumnLines={true}
          rowAlternationEnabled={true}
          allowColumnResizing={true}
          columnAutoWidth={false}
          allowColumnReordering={false}
          style={{ fontSize: "12px" }}
          height={350}
          noDataText="No data available"
        >
          <ColumnFixing enabled={true} />
          <FilterRow visible={false} />
          <SearchPanel visible={false} />
          <HeaderFilter visible={false} />
          <Scrolling mode="virtual" />
          <Selection mode="single" />

          <Column
            dataField="counterpartyName"
            caption="Client Name"
            minWidth={160}
            fixed={true}
            headerCellRender={headerCellRender}
          />
          <Column
            dataField="equityValue"
            caption="Equities"
            width={110}
            dataType="number"
            format={numFmt}
            headerCellRender={headerCellRender}
          />
          <Column
            dataField="moneyMarketPrescribedValue"
            caption="MM Prescribed"
            width={130}
            dataType="number"
            format={numFmt}
            headerCellRender={headerCellRender}
          />
          <Column
            dataField="moneyMarketUnPrescribedValue"
            caption="MM UnPrescribed"
            width={130}
            dataType="number"
            format={numFmt}
            headerCellRender={headerCellRender}
          />
          <Column
            dataField="bondValuePrescribed"
            caption="Bond Prescribed"
            width={130}
            dataType="number"
            format={numFmt}
            headerCellRender={headerCellRender}
          />
          <Column
            dataField="bondValueUnprescribed"
            caption="Bond UnPrescribed"
            width={130}
            dataType="number"
            format={numFmt}
            headerCellRender={headerCellRender}
          />
          <Column
            dataField="propertyValue"
            caption="Property"
            width={110}
            dataType="number"
            format={numFmt}
            headerCellRender={headerCellRender}
          />
          <Column
            dataField="cashValue"
            caption="Unit Trusts"
            width={110}
            dataType="number"
            format={numFmt}
            headerCellRender={headerCellRender}
          />
          <Column
            caption="Total Valuation"
            width={130}
            dataType="number"
            format={numFmt}
            calculateCellValue={(row: any) =>
              (row.equityValue ?? 0) +
              (row.moneyMarketPrescribedValue ?? 0) +
              (row.moneyMarketUnPrescribedValue ?? 0) +
              (row.bondValuePrescribed ?? 0) +
              (row.bondValueUnprescribed ?? 0) +
              (row.propertyValue ?? 0) +
              (row.cashValue ?? 0)
            }
            headerCellRender={headerCellRender}
          />

          <Summary calculateCustomSummary={calculateCustomSummary}>
            <TotalItem
              column="counterpartyName"
              summaryType="count"
              displayFormat="Grand Tot."
            />
            <TotalItem summaryType="sum" column="equityValue" valueFormat={numFmt} />
            <TotalItem summaryType="sum" column="moneyMarketPrescribedValue" valueFormat={numFmt} />
            <TotalItem summaryType="sum" column="moneyMarketUnPrescribedValue" valueFormat={numFmt} />
            <TotalItem summaryType="sum" column="bondValuePrescribed" valueFormat={numFmt} />
            <TotalItem summaryType="sum" column="bondValueUnprescribed" valueFormat={numFmt} />
            <TotalItem summaryType="sum" column="propertyValue" valueFormat={numFmt} />
            <TotalItem summaryType="sum" column="cashValue" valueFormat={numFmt} />
            <TotalItem name="totalValuationSum" summaryType="custom" showInColumn="Total Valuation" valueFormat={numFmt} />
          </Summary>
        </DataGrid>
      </div>

      <style>{`
        .fum-detail-wrapper .dx-datagrid-headers .dx-header-row > td {
          background-color: #4472C4 !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          border-color: #3a62ae !important;
        }
        .fum-detail-wrapper .dx-datagrid-rowsview .dx-row-alt > td {
          background-color: #cfe2f3 !important;
        }
        .fum-detail-wrapper .dx-datagrid-total-footer > .dx-datagrid-content .dx-row > td {
          background-color: #dce6f1 !important;
          font-weight: 700 !important;
          font-style: italic;
          color: #1a1a2e !important;
        }
        .fum-detail-wrapper .dx-datagrid .dx-column-lines > td {
          border-color: #bdd7ee !important;
        }
        .fum-detail-wrapper .dx-datagrid-borders .dx-datagrid-headers,
        .fum-detail-wrapper .dx-datagrid-borders .dx-datagrid-rowsview {
          border-color: #bdd7ee !important;
        }
      `}</style>
    </div>
  );
};

export default FundsUnderManagementDetailGrid;
