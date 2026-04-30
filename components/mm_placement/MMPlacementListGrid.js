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
import "./MMPlacementListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../buttons/IconRow";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import GenericTabs from "./GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../searchbox/CounterSearchGrid";
import { da } from "zod/v4/locales";

function SelectedEmployee(props) {
  if (props.employee) {
    return (
      <p id="selected-employee"></p>
    );
  }
  return null;
}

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

function MMPlacementListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);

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
  const genericTabsRef = useRef(null);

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

  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const orderListPayload = {
        filter: props.filters?.showFilters,
      };

      console.log(
        "📋 PLACEMENT LIST PAYLOAD:",
        JSON.stringify(orderListPayload, null, 2)
      );

      const response = await axios.post(
        getApiUrl(API_CONFIG.MONEYMARKET.PLACEMENT_LIST),
        orderListPayload
      );

      console.log("📥 Refetch response:", response);

      if (response.data && response.data.data) {
        setRawData(response.data.data);
        setApiData(response.data.data);
        console.log("✅ Placement List Data:", response.data.data);
      } else {
        console.warn("No data found in response");
        setRawData([]);
        setApiData([]);
      }
    } catch (error) {
      console.error("❌ Error fetching placement list:", error);
      setRawData([]);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [props.filters?.showFilters]);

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

  const workdateState = useSelector((state) => state.workdateparams)
  const workdate = workdateState?.workdate || " "
const onContextMenuPreparing = useCallback(
  (e) => {
    if (!e.items) e.items = [];

    if (e.row && e.row.rowType === "data") {
      const data = e.row.data;
      const isConfirmed = data.confirmed === true;
      const isRejected = data.rejected === true;
      const isSettled = data.settled === true;
      const isSettlementConfirmed = data.settlementConfirmed === true;
      const isMatured = data.matured === true;
      const isMaturitySettled = data.maturitySettled === true;
      const isMaturitySettlementConfirmed = data.maturitySettlementConfirmed === true;

      e.items.push(
        {
          text: "Confirm Placement",
          icon: "plus",
          disabled:!(!(isConfirmed || isRejected)),
        },
        {
          text: "Settle Placement",
          icon: "forward",
          disabled: !(isConfirmed && !isSettled) , //revised
        },
        {
          text: "Confirm Placement Settlement",
          disabled: !(data.settled && !data.settlementConfirmed), //revised
        },
        {
          text: "Mature Placement",
          icon: "undo",
          disabled: !(data.confirmed && data.settled && data.settlementConfirmed && !data.matured) ,//revised && (data.maturitydate<=workdate),
        },
        {
          text: "Settle Placement Maturity",
          icon: "close",
          disabled: !(data.matured && !data.maturitySettled), //revised
        },
        {
          text: "Rollover Placement",
          disabled: !(!isMatured || isRejected), 
        },
        {
          text: "Confirm Maturity Settlement",
          disabled: !((data.confirmed && data.settled && data.matured && data.maturitySettled && !isMaturitySettlementConfirmed)) , //Revised
        },
        {
          text: "Un-confirm Maturity Settlement",
         disabled: !((data.settled && data.matured && data.maturitySettled && isMaturitySettlementConfirmed)) , //Revised
        },
        {
          text: "Un-settle Placement Maturity",
          disabled: !(data.maturitySettled && !data.maturitySettlementConfirmed), //revised
        },
        {
          text: "Un-mature Placement",
          disabled: !(data.matured && !data.maturitySettled), //revised
        },
        {
          text: "Un-confirm Placement Settlement",
          disabled: !(data.confirmed && data.settled && data.settlementConfirmed && !data.matured), //revised
        },
        {
          text: "Un-settle Placement",
          disabled: !(data.settled && !data.settlementConfirmed), //revised
        },
        {
          text: "Un-confirm Placement",
          disabled: !(data.confirmed && !data.settled), //revised
        },
        {
          text: "Reject",
          disabled:!(!(data.confirmed || data.rejected)) ,//revised
        },
        {
          text: "Un-reject Placement",
          disabled: !(data.rejected && !data.terminated), //revised
        },
        {
          text: "Terminate Placement",
          disabled: !(!(data.rejected || data.matured)), //revised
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
          filter: props.filters.showFilters,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.PLACEMENT_LIST),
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
  }, [props.filters.showFilters]);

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
                props.filters.showConfirmed ||
                props.filters.showRejected ||
                props.filters.showMatured ||
                props.filters.showMaturedAllocation ||
                props.filters.showRejectedAllocation ||
                props.filters.showTerminated;

              if (hasStatusFilter) {
                if (props.filters.showConfirmed && order.confirmed === true) {
                  passesFilter = true;
                }
                if (props.filters.showRejected && order.rejected === true) {
                  passesFilter = true;
                }
                if (props.filters.showMatured && order.matured === true) {
                  passesFilter = true;
                }
                if (props.filters.showTerminated && order.terminated === true) {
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

      <DataGrid
        ref={dataGridRef}
        id="dataGridCounterSearch"
        dataSource={apiData}
        keyExpr="id"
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
        <Column
          dataField="confirmed"
          caption="Status"
          width={40}
          allowHiding={true}
          visible={true}
          cellRender={StatusCell}
          allowSorting={false}
        ></Column>

        <Column dataField="id" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="dealNo"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="accountID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="accountNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="counterpartyName"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>
        <Column dataField="userID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="userName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="instrumentID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="valueDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="rate" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="nominal"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="price" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityValue"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="netMaturityValue"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="tax" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column
          dataField="exposureName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="interest"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="rejected"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="matured"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="secured"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="prescribed"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="rollover"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="paymentReferenceNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="tradingCounterpart"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="settled"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="settlementConfirmed"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="settlementDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityCounterpart"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturitySettlementDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityPaymentReferenceNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityPaymentType"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturitySettled"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturitySettlementConfirmed"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="creationDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="yieldRate"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="discountRate"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="discount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="isDiscountToYield"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="profit"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="amount"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="commissionPercentage"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="commission"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="terminated"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="terminationSourceDealID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="rolloverSourceDealID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="isPriceToValue"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="sourceOrderID"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="sourceAllocationOrderID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="sourceAllocationOrderItemID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="daysToRun"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="yieldToMaturity"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="currencyID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="currCode"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column dataField="annum" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="securityValue"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentTypeName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentLimit"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentTradedAreaPercentage"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentTradedVolumePercentage"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentActualLimit"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentTradedPercentage"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="rateTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="discountTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="paymentTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityPaymentTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="tenor" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="summary"
          allowHiding={true}
          visible={true}
          width={200}
        >
          <RequiredRule />
        </Column>
        <Column dataField="status" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="orderNo"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="arrangementFee"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="arrangementFeeRate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="managementFee"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="managementFeeRate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="takeOn" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="differentialInterest"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="differentialInterestRate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="terminationComment"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>
        <MasterDetail
          enabled={true}
          component={DetailSection}
          defaultExpandedRows={[]}
          autoExpandAll={true}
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
              onClick={() => {
                console.log("Refresh clicked");
                refetchGridData();
              }}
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

      <SelectedEmployee employee={selectedEmployee} />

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
              ref={genericTabsRef}
              handleInterestMaturityChange={handleInterestMaturityChange}
              onCalculationDataChange={handleInterestMaturityChange}
              onOrderSaved={refetchGridData}
              onOrderSaveComplete={handleCloseModal}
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
              onClick={() => genericTabsRef.current?.orderListModalSave?.()}
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MMPlacementListGrid;
