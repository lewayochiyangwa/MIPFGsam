import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";
import Modal from "react-modal";
import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  RequiredRule,
  FilterRow,
  SearchPanel,
  GroupPanel,
  Selection,
  Summary,
  GroupItem,
  Editing,
  Grouping,
  Toolbar,
  Item,
  MasterDetail,
  Export,
} from "devextreme-react/data-grid";
import {
  Badge,
  BriefcaseBusiness,
  ChessQueen,
  CreditCard,
  Image,
  Landmark,
  RefreshCcw,
} from "lucide-react";
import {
  FaSyncAlt,
  FaEdit,
  FaTimes,
  FaCheck,
  FaSearch,
  FaFileAlt,
  FaCalculator,
  FaSave,
  FaBan,
  FaChessQueen,
  FaChessKing,
  FaMoneyCheck,
} from "react-icons/fa";
import { IconGitBranch } from "@tabler/icons-react";
import { Button as ShadcnButton } from "@/components/ui/button";
import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel"; // ✅ Add LoadPanel

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./MMDealNotesListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../reduxtuto/counter/CounterSlice";
import { store } from "../../reduxtuto/store";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../../buttons/IconRow";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import GenericTabs from "../../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../../searchbox/CounterSearchGrid";
import DatePickersInRow from "@/components/mm_transanctions/DatePickersInRow";
import InLineDatePickerFields from "@/components/orders/DatePickerFields";
import CheckBoxFields from "@/components/orders/CheckBoxFields";



function DetailSection(props) {
  const order = props.data.data;
  return (
    <div style={{ padding: "5px", margin: "0", backgroundColor: "#f9f9f9" }}>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}
      >
        <div>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Instrument Type:</strong> {order.instrumentTypeName}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Value Date:</strong> {order.valueDate}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Tenor:</strong> {order.tenor}
          </p>
        </div>
      </div>
    </div>
  );
}

function StatusCell(props) {
  const data = props.data;

  if (
    data.confirmed &&
    !data.matured &&
    !data.maturitySettled &&
    !data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CheckCircle2 size={20} color="green" />
      </div>
    );
  }

  if (data.rejected) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <XCircle size={20} color="red" />
      </div>
    );
  }

  if (
    data.status == 6 &&
    data.matured &&
    data.maturitySettled &&
    data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <FaChessKing size={20} color="yellow" />
      </div>
    );
  }
  if (
    data.confirmed &&
    data.matured &&
    data.maturitySettled &&
    !data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CreditCard size={20} color="green" />
      </div>
    );
  }

  if (
    data.confirmed &&
    data.matured &&
    !data.maturitySettled &&
    !data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <BriefcaseBusiness size={20} color="brown" />
      </div>
    );
  }

  if (
    data.status == 7 &&
    data.confirmed &&
    !data.rejected &&
    data.matured &&
    data.maturitySettled &&
    data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <RefreshCcw size={20} color="blue" />
      </div>
    );
  }
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span style={{ fontSize: "12px", color: "#999" }}>-</span>
    </div>
  );
}

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Main sheet");
    exportDataGrid({
      worksheet: worksheet,
      component: e.component,
    }).then(function () {
      workbook.xlsx.writeBuffer().then(function (buffer) {
        saveAs(
          new Blob([buffer], { type: "application/octet-stream" }),
          "DataGrid.xlsx"
        );
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({
      jsPDFDocument: doc,
      component: e.component,
    }).then(() => {
      doc.save("DataGrid.pdf");
    });
  }
}

function MMDealNotesListGrid2(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
   const [isPrintedDealNotes, setIsPrintedDealNotes] = useState(false);

    const onPrintedDealNotesChange = (checked) => {
        setIsPrintedDealNotes(checked);
    };

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
  };
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    if (isSearchActive) setIsSearchActive(false);
  };

  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // ✅ Loading from server
  const [isFiltering, setIsFiltering] = useState(false); // ✅ Filtering locally
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server

  const dataGridRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      console.log("Selected order:", employee);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);


  // Filter states
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);

  // Helper function to format currency
  const formatCurrency = (value) => {
    if (!value && value !== 0) return "0.00";
    return Number(value).toFixed(2);
  };

  // Callback to receive calculation data from GenericTabs
  const handleInterestMaturityChange = (data) => {
    console.log("📥 Received calculation data in OrderListGrid:", data);
    setCalculationData(data);
  };

  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

  const handleGoToPlacement = useCallback((rowData) => {
    console.log("✅ Go To Placement clicked for:", rowData);
    alert(`Going to placement for ${rowData.counterpartyName}`);
  }, []);

  const handleConfirm = useCallback((rowData) => {
    console.log("✅ Confirm clicked for:", rowData);
    alert(`Confirming order ${rowData.orderNo}`);
  }, []);

  const handleUnConfirm = useCallback((rowData) => {
    console.log("✅ Un Confirm Order clicked for:", rowData);
    alert(`Un-confirming order ${rowData.orderNo}`);
  }, []);

  const handleReject = useCallback((rowData) => {
    console.log("✅ Reject clicked for:", rowData);
    alert(`Rejecting order ${rowData.orderNo}`);
  }, []);

  const handleUnReject = useCallback((rowData) => {
    console.log("✅ Un Reject Order clicked for:", rowData);
    alert(`Un-rejecting order ${rowData.orderNo}`);
  }, []);

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
  }, []);

  const doEditSelected = useCallback(() => {
    if (selectedRow) {
      console.log("Editing:", selectedRow);
      // TODO: Implement edit logic
      return;
    }
    if (selectedEmployee) {
      console.log("Editing:", selectedEmployee);
      // TODO: Implement edit logic
      return;
    }
    alert("Please select a row before clicking Edit.");
  }, [selectedRow, selectedEmployee]);

  const onRowClick = useCallback((e) => {
    if (e.event && e.event.button === 2) {
      e.event.preventDefault();
      if (e.data) {
        console.log("✅ Right-click detected on row:", e.data);
        setSelectedRow(e.data);
        const gridInstance = dataGridRef.current?.instance;
        if (gridInstance) {
          gridInstance.selectRowsByIndexes([e.rowIndex]);
        }
        const contextMenuInstance = contextMenuRef.current?.instance;
        if (contextMenuInstance) {
          console.log(
            "📍 Showing context menu at:",
            e.event.pageX,
            e.event.pageY
          );
          contextMenuInstance.show({
            x: e.event.pageX,
            y: e.event.pageY,
          });
        } else {
          console.error("❌ Context menu instance not found");
        }
      }
    }
  }, []);

  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];

      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;
        const isConfirmed = data.confirmed === true;
        const isRejected = data.rejected === true;

        const isConfirmPlacement = data.confirmed === true;
        const isSettlePlacement = data.settled === true;
        const isConfirmPlacementSettlementx = data.settlementConfirmed === true;

        e.items.push(
          {
            text: "Confirm Placement",
            icon: "plus",
            disabled: isConfirmPlacement,
            onClick: () => handleNewOrder(e.row.data),
          },
          {
            text: "Settle Placement",
            icon: "forward",
            disabled: isSettlePlacement,
            onClick: () => handleGoToPlacement(e.row.data),
          },
          {
            text: "Confirm Placement Settlement",
            disabled:data.settlementConfirmed,
            onClick: () => {console.log},//handleConfirm(e.row.data),
          },
          {
            text: "Mature Placement",
            icon: "undo",
            disabled: data.matured,
            onClick: () => handleUnConfirm(e.row.data),
          },
          {
            text: "Settle Placement Maturity",
            icon: "close",
            onClick: () => handleReject(e.row.data),
            disabled: data.settled,
          },
          {
            text: "Rollover Placement",
            disabled: !data.matured,  // you can rollover only matured placements
            onClick: () => handleUnReject(e.row.data),
          },
          {
            text: "Confirm Maturity Settlement",
            disabled:!data.maturitySettled,
            onClick: () => handleUnReject(e.row.data),
          },
          {
            disabled: !data.maturitySettlementConfirmed,
            text: "Un-confirm Maturity Settlement",
            onClick: () => handleUnReject(e.row.data),
          },
          {
            text: "Un-settle Placement Maturity",
            disabled: !data.maturitySettled,
            onClick: () => handleUnReject(e.row.data),
          },
          {
            text: "Un-mature Placement",
            disabled: !data.matured,
            onClick: () => handleUnReject(e.row.data),
          },
           {
            text: "Un-confirm  Placement Settlement",
            disabled:data.matured,
            onClick: () => handleUnReject(e.row.data),
          },
          {
            text: "Un-settle Placement",
            disabled: data.settlementConfirmed,
            onClick: () => handleUnReject(e.row.data),
          },

                    {
            text: "Un-confirm Placement",
            disabled:(data.settled),
            onClick: () => handleUnReject(e.row.data),
          },

                              {
            text: "Reject",
            disabled:(data.settled),
            onClick: () => handleUnReject(e.row.data),
          },

                              {
            text: "Un-reject Placement",
            disabled:(data.settled),
            onClick: () => handleUnReject(e.row.data),
          },

                                        {
            text: "Terminate Placement",
            disabled:(data.matured),
            onClick: () => handleUnReject(e.row.data),
          },
         
          {
            text: "Export to Excel",
            icon: "export",
            onClick: () => handleExportToExcel(e.row.data),
          }
        );

        setSelectedRow(e.row.data);
      }
    },
    [
      handleNewOrder,
      handleGoToPlacement,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExportToExcel,
    ]
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Order":
            handleNewOrder(selectedRow);
            break;
          case "Go To Placement":
            handleGoToPlacement(selectedRow);
            break;
          case "Confirm":
            handleConfirm(selectedRow);
            break;
          case "Un Confirm Order":
            handleUnConfirm(selectedRow);
            break;
          case "Reject Order":
            handleReject(selectedRow);
            break;
          case "Un Reject Order":
            handleUnReject(selectedRow);
            break;
          case "Export to Excel":
            handleExportToExcel(selectedRow);
            break;
          default:
            break;
        }
      }
    },
    [
      selectedRow,
      handleNewOrder,
      handleGoToPlacement,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExportToExcel,
    ]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          startDate: fromDate,
          endDate: toDate,
          assets:true,
          liabilities:false,
        };

        console.log(
          "📋 Deal Notes LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.DASHBOARDS.DEAL_NOTESLIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅ Order List Data:", response.data.data);
        } else {
          console.warn("No data found in response");
          setRawData([]);
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ Error fetching order list:", error);
        setRawData([]);
        setApiData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [fromDate, toDate]);

  // ✅ Filter effect - shows filtering indicator
  useEffect(() => {
    if (rawData.length === 0) return;

    const applyFilters = () => {
      // ✅ Only show filtering indicator if filters are actually being applied
      const hasActiveFilters =
        props.filters &&
        (props.filters.showConfirmed ||
          props.filters.showRejected ||
          props.filters.showRejectedAllocation ||
          props.filters.showMatured ||
          props.filters.showMaturedAllocation ||
          props.filters.showTerminated ||
          props.filters.fromDate ||
          props.filters.toDate);

      if (hasActiveFilters) {
        setIsFiltering(true);
      }

      setTimeout(
        () => {
          let filteredData = rawData;

          if (hasActiveFilters) {
            filteredData = rawData.filter((order) => {
              let passesFilter = false;

              const hasStatusFilter =
                props.filters.showConfirmed


              if (hasStatusFilter) {
                if (props.filters.showConfirmed && order.confirmed === true) {
                  passesFilter = true;
                }
             
              } else {
                passesFilter = true;
              }

              if (
                passesFilter &&
                (props.filters.fromDate || props.filters.toDate)
              ) {
                const orderDate = new Date(order.creationDate);

                if (props.filters.fromDate) {
                  const fromDate = new Date(props.filters.fromDate);
                  fromDate.setHours(0, 0, 0, 0);
                  if (orderDate < fromDate) {
                    passesFilter = false;
                  }
                }

                if (props.filters.toDate && passesFilter) {
                  const toDate = new Date(props.filters.toDate);
                  toDate.setHours(23, 59, 59, 999);
                  if (orderDate > toDate) {
                    passesFilter = false;
                  }
                }
              }

              return passesFilter;
            });
          }

          setApiData(filteredData);
          console.log("✅ Filtered Data:", filteredData.length, "records");
          setIsFiltering(false);
        },
        hasActiveFilters ? 100 : 0
      ); // ✅ No delay if no filters
    };

    applyFilters();
  }, [props.filters, rawData]);

  const contextMenuRef = useRef(null);

  return (
    <div className="App" style={{ position: "relative" }}>
      {/* ✅ Loading Panel - for initial data fetch */}
      <LoadPanel
        visible={isLoading}
        message="Loading ..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.5)"
      />

      {/* ✅ Filtering Panel - for client-side filtering */}
      <LoadPanel
        visible={isFiltering}
        message="Applying filters..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(33,150,243,0.2)"
        height={80}
      />
 
      <div className="flex gap-4 mb-4 items-center">
        <div className="flex-1">
          <InLineDatePickerFields
            name="Value Date"
            value={fromDate}
            onDateChange={setFromDate}
          />
        </div>
        <div className="flex-1">
          <InLineDatePickerFields
            name="To Date"
            value={toDate}
            onDateChange={setToDate}
          />
        </div>

        <CheckBoxFields
        onChange={onPrintedDealNotesChange}
        name="Printed Deal Notes"
        checked={isPrintedDealNotes}
        />
      </div>
      
      <DataGrid
        ref={dataGridRef}
        id="dataGridCounterSearch"
        dataSource={apiData}
        keyExpr="dealID"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onSelectionChanged={selectEmployee}
        onRowClick={onRowClick}
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 200px)" // Grid Fixed Height
      >
        <ColumnChooser enabled={true} mode="select" />

  {/* Main Deal Information */}
  <Column dataField="dealID" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
          <Column
            dataField="confirmed"
            caption="Status"
            width={40}
            allowHiding={true}
            visible={true}
            cellRender={StatusCell}
            allowSorting={false}
          ></Column>
  <Column
    dataField="dealNo"
    caption="Deal No"
    allowHiding={true}
    visible={true}
    width={100}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="accountNo"
    caption="Account No"
    allowHiding={true}
    visible={true}
    width={120}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="clientName"
    caption="Client Name"
    allowHiding={true}
    visible={true}
    width={150}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="clientNo"
    caption="Client No"
    allowHiding={true}
    visible={true}
    width={100}
  >
    <RequiredRule />
  </Column>

  {/* User Information */}
  <Column dataField="userID" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column
    dataField="userName"
    caption="User Name"
    allowHiding={true}
    visible={true}
    width={120}
  >
    <RequiredRule />
  </Column>

  {/* Instrument Information */}
  <Column dataField="instrumentID" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column
    dataField="instrumentTypeName"
    caption="Instrument Type"
    allowHiding={true}
    visible={true}
    width={150}
  >
    <RequiredRule />
  </Column>

  {/* Date Columns */}
  <Column
    dataField="valueDate"
    caption="Value Date"
    allowHiding={true}
    visible={true}
    width={120}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="maturityDate"
    caption="Maturity Date"
    allowHiding={true}
    visible={true}
    width={120}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="creationDate"
    caption="Creation Date"
    allowHiding={true}
    visible={true}
    width={120}
  >
    <RequiredRule />
  </Column>

  {/* Financial Columns */}
  <Column
    dataField="rate"
    caption="Rate"
    allowHiding={true}
    visible={true}
    width={80}
    format="#0.#####"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="yieldRate"
    caption="Yield Rate"
    allowHiding={true}
    visible={true}
    width={80}
    format="#0.#####"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="discountRate"
    caption="Discount Rate"
    allowHiding={true}
    visible={true}
    width={80}
    format="#0.#####"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="nominal"
    caption="Nominal"
    allowHiding={true}
    visible={true}
    width={120}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="price"
    caption="Price"
    allowHiding={true}
    visible={true}
    width={120}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="amount"
    caption="Amount"
    allowHiding={true}
    visible={true}
    width={120}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="maturityValue"
    caption="Maturity Value"
    allowHiding={true}
    visible={true}
    width={120}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="netMaturityValue"
    caption="Net Maturity Value"
    allowHiding={true}
    visible={true}
    width={120}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="interest"
    caption="Interest"
    allowHiding={true}
    visible={true}
    width={100}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="tax"
    caption="Tax"
    allowHiding={true}
    visible={true}
    width={100}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="discount"
    caption="Discount"
    allowHiding={true}
    visible={true}
    width={100}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="profit"
    caption="Profit"
    allowHiding={true}
    visible={true}
    width={100}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="commission"
    caption="Commission"
    allowHiding={true}
    visible={true}
    width={100}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="commissionPercentage"
    caption="Commission %"
    allowHiding={true}
    visible={true}
    width={100}
    format="#0.0000"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="witholdingTax"
    caption="Withholding Tax"
    allowHiding={true}
    visible={true}
    width={100}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="vat"
    caption="VAT"
    allowHiding={true}
    visible={true}
    width={100}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>

  {/* Tenor and Status Flags */}
  <Column
    dataField="tenor"
    caption="Tenor"
    allowHiding={true}
    visible={true}
    width={80}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="status"
    caption="Status"
    allowHiding={true}
    visible={true}
    width={80}
  >
    <RequiredRule />
  </Column>

  {/* Boolean Status Columns */}
 
  <Column
    dataField="rejected"
    caption="Rejected"
    allowHiding={true}
    visible={true}
    width={80}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="matured"
    caption="Matured"
    allowHiding={true}
    visible={true}
    width={80}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="rollover"
    caption="Rollover"
    allowHiding={true}
    visible={true}
    width={80}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="printed"
    caption="Printed"
    allowHiding={true}
    visible={true}
    width={80}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="printCount"
    caption="Print Count"
    allowHiding={true}
    visible={true}
    width={80}
  >
    <RequiredRule />
  </Column>

  {/* Rate and Payment Types */}
  <Column
    dataField="rateTypeName"
    caption="Rate Type"
    allowHiding={true}
    visible={true}
    width={100}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="discountTypeName"
    caption="Discount Type"
    allowHiding={true}
    visible={true}
    width={100}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="paymentTypeName"
    caption="Payment Type"
    allowHiding={true}
    visible={true}
    width={100}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="maturityPaymentTypeName"
    caption="Maturity Payment Type"
    allowHiding={true}
    visible={true}
    width={120}
  >
    <RequiredRule />
  </Column>

  {/* Currency */}
  <Column
    dataField="currCode"
    caption="Currency"
    allowHiding={true}
    visible={true}
    width={80}
  >
    <RequiredRule />
  </Column>

  {/* Additional Financial Flags */}
  <Column
    dataField="isDiscountToYield"
    caption="Discount to Yield"
    allowHiding={true}
    visible={true}
    width={100}
  >
    <RequiredRule />
  </Column>
  <Column
    dataField="isPriceToValue"
    caption="Price to Value"
    allowHiding={true}
    visible={true}
    width={100}
  >
    <RequiredRule />
  </Column>

  {/* Rollover Information */}
  <Column
    dataField="rolloverSourceDealID"
    caption="Rollover Source Deal"
    allowHiding={true}
    visible={true}
    width={120}
    format="#,##0.00"
  >
    <RequiredRule />
  </Column>

  {/* Payment Reference */}
  <Column
    dataField="paymentReferenceNo"
    caption="Payment Reference"
    allowHiding={true}
    visible={true}
    width={120}
  >
    <RequiredRule />
  </Column>

  {/* Exposure Information */}
  <Column
    dataField="exposureName"
    caption="Exposure"
    allowHiding={true}
    visible={true}
    width={120}
  >
    <RequiredRule />
  </Column>

  {/* Account Information */}
  <Column dataField="accountID" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="balancingAccountID" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>

  {/* Address Information (Hidden by default) */}
  <Column dataField="postalAddress" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="postalAddress2" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="postalAddress3" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="postalCity" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="postalCountry" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>

  {/* Dimension Information (Hidden by default) */}
  <Column dataField="dimensionName" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="dimension2Name" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="dimension3Name" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="dimension4Name" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>
  <Column dataField="dimension5Name" allowHiding={true} visible={false}>
    <RequiredRule />
  </Column>


        <MasterDetail
          enabled={true}
          component={DetailSection}
          defaultExpandedRows={[]}
          autoExpandAll={false}
        />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />

        <Selection mode="single" />

        <Toolbar>
          <Item name="groupPanel" />

          <Item location="before">
            <Button
              className="refresh-button"
              icon="refresh"
              hint="Refresh"
              onClick={() => console.log("Refresh clicked")}
            />
          </Item>
          <Item location="before">
            <Button
              className="add-button"
              icon="file"
              hint="New"
              onClick={() => handleOpenModal()}
            />
          </Item>

        
          <Item location="before">
            <Button
              className="check-button"
              icon="check"
              hint="CONFIRM"
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
            />
          </Item>
          <Item location="before">
            <Button
              className="revert-button"
              icon="revert"
              hint="Reject"
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
            />
          </Item>

          <Item name="addRowButton" showText="always" location="before" />
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>

      <ContextMenu
        ref={contextMenuRef}
        target="#dataGridCounterSearch"
        showEvent="none"
        hideOnOutsideClick={true}
        onItemClick={onContextMenuItemClick}
      />

     

      {/* Premium Enterprise Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> Order Details
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Search Section */}
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-input-group">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search account or deal..."
                value={inputValue}
                onChange={handleInputChange}
                className="search-input"
              />
              <button type="submit" className="search-btn">
                Search
              </button>
            </div>
          </form>

          {isSearchActive && <CounterSearchGrid inputed={inputValue} />}

          {/* Account Summary Grid */}
          <div className="details-grid">
            <OrderDetailsTexts2
              name="Account No."
              value={accountData?.[0]?.accountNo || "—"}
              name2="Order Limit"
              value2={
                accountDetails?.data?.[0]?.creditLimit?.toFixed(2) || "0.00"
              }
            />
            <OrderDetailsTexts2
              name="Security Value"
              value={
                accountDetails?.data?.[0]?.securityValue?.toFixed(2) || "0.00"
              }
              name2="Cover Value"
              value2={
                accountDetails?.data?.[0]?.coverValue?.toFixed(2) || "0.00"
              }
            />
            <OrderDetailsTexts2
              name="Currency"
              value={count.currCode || "—"}
              name2="Book Size Limit"
              value2={
                accountDetails?.data?.[0]?.actualCredit?.toFixed(2) || "0.00"
              }
            />
          </div>

          {/* Tabs */}
          <div className="tabs-container">
            <GenericTabs
              handleInterestMaturityChange={handleInterestMaturityChange}
              onCalculationDataChange={handleInterestMaturityChange}
            />
          </div>

          {/* Calculation Summary */}
          <div className="calculation-summary">
            <h3>
              <FaCalculator /> Calculation Summary
            </h3>
            {calculationData ? (
              <OrderDetailsTexts2
                name="Interest"
                value={formatCurrency(calculationData.interest)}
                name2="Maturity Value"
                value2={formatCurrency(calculationData.maturityValue)}
              />
            ) : (
              <p style={{ color: "#999", fontSize: "14px" }}>
                Enter parameters and calculate to see results
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MMDealNotesListGrid2;
