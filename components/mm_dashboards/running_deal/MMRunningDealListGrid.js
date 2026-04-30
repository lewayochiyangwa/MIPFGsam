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
  GroupItem,
  Editing,
  Grouping,
  Toolbar,
  Item,
  MasterDetail,
  Summary,
  TotalItem,
  Export,
} from "devextreme-react/data-grid";
import {
  Badge,
  Briefcase,
  BriefcaseBusiness,
  ChessQueen,
  CreditCard,
  Image,
  Landmark,
  RefreshCcw,
  TriangleAlert,
  TriangleAlertIcon,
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
import { toast } from "sonner"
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
import "./MMRunningDealListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../reduxtuto/counter/CounterSlice";
import { store } from "../../reduxtuto/store";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import InLineOrderDetailsFields from "../../orders/InLineOrderDetailsFields";
import OrderDetailsText_Field  from "../../orders/OrderDetailsText_Field";
import DatePickerFields  from "../../orders/DatePickerFields";
import OrderDate_TxtField from "../../orders/OrderDate_TxtField";

const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../../searchbox/CounterSearchGrid";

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

  if (data.confirmed && !data.matured) {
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

  if(data.confirmed &&data.matured){

   return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Briefcase size={20} color="blue" />
      </div>
    );
  }

    if(data.confirmed && !data.matured){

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

  if (!data.rejected && !data.confirmed) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <TriangleAlert size={20} color="yellow" />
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

function MMRunningDealListGrid(props) {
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

    const [terminationData, setTerminationData] = useState({
    penaltyRate: "",
    comment: "",
    amount: "",
    manualTermination: true
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

    const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [rawData, setRawData] = useState([]);
  const [dealViewData, setDealViewData] = useState([]);

    const [maturityDate, setMaturityDate] = useState(null);

  const [toDate, setToDate] = useState(null);

  const dataGridRef = useRef(null);
  const [tenor, setTenor] = useState(365);

    const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [lastSelectedRowId, setLastSelectedRowId] = useState(null);
const [selectedDeal, setSelectedDeal] = useState(null);
  // Function to refetch grid data
  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const orderListPayload = {
        date: toDate,
        assets: true,
        liabilities: false,
      };

      console.log(
        "📋 RUNNING DEAL LIST PAYLOAD:",
        JSON.stringify(orderListPayload, null, 2)
      );

      const response = await axios.post(
        getApiUrl(API_CONFIG.DASHBOARDS.RUNNING_DEAL_LIST),
        orderListPayload
      );

      if (response.data && response.data.data) {
        setRawData(response.data.data);
        setApiData(response.data.data);
        console.log(
          "✅ ALLOCATION ITEM List Data Refreshed:",
          response.data.data
        );

        // Refocus on the last selected row if it still exists
        if (lastSelectedRowId && dataGridRef.current?.instance) {
          setTimeout(() => {
            const gridInstance = dataGridRef.current?.instance;
            const rowIndex = response.data.data.findIndex(
              (row) => row.id === lastSelectedRowId
            );
            if (rowIndex !== -1) {
              gridInstance.selectRowsByIndexes([rowIndex]);
            }
          }, 100);
        }
      } else {
        setRawData([]);
        setApiData([]);
      }
    } catch (error) {
      console.error("❌ Error refetching grid data:", error);
      setRawData([]);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [lastSelectedRowId]);
  const [calculationData, setCalculationData] = useState(null);

  // Handle termination form input changes
  const handleTerminationInputChange = useCallback((field, value) => {
    setTerminationData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

 const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
    setTerminationData({
      penaltyRate: "",
      comment: "",
      amount: "",
      manualTermination: true
    });
    setSaveError(null);
    setSaveSuccess(false);
  };
  const handleSaveTermination = useCallback(async () => {

if (new Date(maturityDate) > new Date(selectedEmployee.maturityDate)) {
    alert("Termination date must be before the original maturity date");
         
    return;
}
 if (!selectedEmployee?.dealID) {
    setSaveError("No deal selected for termination");
    return;
  }

    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const payload = {
 dealID: selectedEmployee.dealID, // ← Use selectedDeal here
    maturityDate: maturityDate ? new Date(maturityDate).toISOString() : new Date().toISOString(),
    amount: parseFloat(selectedDeal.nominal) || 0,
        penaltyRate: parseFloat(terminationData.penaltyRate) || 0,
        manualTermination: true,
        comment: terminationData.comment || ""
      };

      console.log("📤 Sending termination request:", payload);

      const response = await axios.post(
        getApiUrl(API_CONFIG.MONEYMARKET.DEAL_TERMINATE),
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data) {
        console.log("✅ Deal terminated successfully:", response.data);
        setSaveSuccess(true);
        
        // Close modal after successful save
        setTimeout(() => {
          handleCloseModal();
          refetchGridData(); // Refresh the grid data
        }, 1500);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("❌ Error terminating deal:", error);
      setSaveError(
        error.response?.data?.message || 
        error.message || 
        "Failed to terminate deal"
      );
    } finally {
      setIsSaving(false);
    }
  }, [selectedDeal, maturityDate, terminationData, refetchGridData]);

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    if (isSearchActive) setIsSearchActive(false);
  };


  
  const tenorInput = (e) => {
    const newTenor = Number(e.target.value);
    
    // Prevent negative or zero tenor
    if (newTenor <= 0) {
      setValidationError("Tenor must be greater than 0");
      return;
    }
    
    setTenor(newTenor);
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setLastSelectedRowId(employee.id); // Track the selected row ID
      setgridRowClicked(false);
      console.log("Selected order:", employee);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);



  // Helper function to format currency
  const formatCurrency = (value) => {
    if (!value && value !== 0) return "0.00";
    return Number(value).toFixed(2);
  };

const handleTerminate = useCallback(
  async (rowData) => {
    try {
      const payload = { dealID: rowData.dealID };
      const response = await fetch(
        getApiUrl(API_CONFIG.MONEYMARKET.DEAL_VIEW),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (result.status === "Ok") {
        const dealData = result.data[0];
        setSelectedDeal(dealData); // Store the selected deal
        setDealViewData(dealData);
        handleOpenModal();
      }
    } catch (error) {
      console.error("❌ Error confirming transaction:", error);
    }
  },
  [refetchGridData]
);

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

        e.items.push(
          {
            text: "Terminate",
            icon: "forward",
            disabled: !data.terminated && data.matured,
            onClick: () => handleTerminate(e.row.data),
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
    [handleTerminate, handleExportToExcel]
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "Terminate":
            handleTerminate(selectedRow);
            break;
          case "Export to Excel":
            handleExportToExcel(selectedRow);
            break;
          default:
            break;
        }
      }
    },
    [selectedRow, handleTerminate, handleExportToExcel]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          date: toDate,
          assets: true,
          liabilities: false,
        };

        console.log(
          "📋 RUNNING DEAL LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.DASHBOARDS.RUNNING_DEAL_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅ Running Deals Assets Data:", response.data.data);
        } else {
          console.warn("No data found in response");
          setRawData([]);
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ Error fetching Deals Assets list:", error);
        setRawData([]);
        setApiData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [toDate]);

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
      <div className="w-1/3 mb-6">
        <InLineDatePickerFields
          name="To Date"
          value={toDate}
          onDateChange={setToDate}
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
        height="calc(100vh - 100px)" // Grid Fixed Height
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

        <Column dataField="dealID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>

        <Column
          dataField="dealNo"
          allowHiding={true}
          visible={true}
          width={100}
          caption="Deal No"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="accountTypeName"
          allowHiding={true}
          visible={true}
          width={100}
          caption="Account Type"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="instrumentTypeName"
          allowHiding={true}
          visible={true}
          width={100}
          caption="Instrument Type"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="counterpartyName"
          allowHiding={true}
          visible={true}
          width={150}
          caption="Counterparty"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="nominal"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Nominal"
          dataType="number"
          format={{ type: "fixedPoint", precision: 2 }}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="interest"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Interest"
          dataType="number"
          format={{ type: "fixedPoint", precision: 2 }}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="rate"
          allowHiding={true}
          visible={true}
          width={80}
          caption="Rate"
          dataType="number"
          format={{ type: "fixedPoint", precision: 2 }}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="valueDate"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Value Date"
          dataType="date"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="maturityDate"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Maturity Date"
          dataType="date"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="currencyCode"
          allowHiding={true}
          visible={true}
          width={80}
          caption="Currency"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="status"
          allowHiding={true}
          visible={true}
          width={80}
          caption="Status"
          dataType="number"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="prescribed"
          allowHiding={true}
          visible={true}
          width={80}
          caption="Prescribed"
          dataType="boolean"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="maturityValue"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Maturity Value"
          dataType="number"
          format={{ type: "fixedPoint", precision: 2 }}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="price"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Price"
          dataType="number"
          format={{ type: "fixedPoint", precision: 2 }}
        >
          <RequiredRule />
        </Column>

        <Summary>
          <TotalItem
            column="nominal"
            summaryType="sum"
            valueFormat={{ type: "fixedPoint", precision: 2 }}
            displayFormat="Total: {0}"
          />
          <TotalItem
            column="price"
            summaryType="sum"
            valueFormat={{ type: "fixedPoint", precision: 2 }}
            displayFormat="Total: {0}"
          />
          <TotalItem
            column="interest"
            summaryType="sum"
            valueFormat={{ type: "fixedPoint", precision: 2 }}
            displayFormat="Total: {0}"
          />
        </Summary>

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
 {/* Premium Enterprise Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header gradient-warning">
          <h2 className="modal-title">
            <TriangleAlertIcon color="yellow" /> Deal Termination
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Search Section */}
          <div className="card-divider2">Counterparty Details</div>

          {/* Account Summary Grid */}
          <div className="details-grid">
            <OrderDetailsTexts2
              name="Name"
              value={dealViewData.counterpartyName || "—"}
            />
            <OrderDetailsTexts2
              name="Account No"
              value={dealViewData.accountNo || "-"}
            />
            <OrderDetailsTexts2
              name="Actual Balance"
              value={dealViewData.actualBalance || "—"}
              name2="Available Balance"
              value2={dealViewData.availableBalance || "-"}
            />
          </div>

          <div className="card-divider2">Deal Details</div>

          <div className="details-grid">
            <OrderDetailsTexts2
              name="Deal No."
              value={dealViewData.dealNo || "—"}
            />

            <OrderDetailsTexts2
              name="Value Date"
              value={dealViewData.valueDate || "—"}
              name2="Rate"
              value2={dealViewData.rate || "-"}
            />

            <OrderDetailsTexts2
              name="Maturity Date"
              value={dealViewData.maturityDate || "—"}
              name2="Nominal"
              value2={dealViewData.nominal || "-"}
            />

            <OrderDetailsTexts2
              name="Tenor"
              value={dealViewData.tenor || "—"}
              name2="Maturity value"
              value2={dealViewData.maturityValue || "-"}
            />

            <OrderDetailsTexts2
              name="Days Run"
              value={dealViewData.daysToRun || "—"}
            />
          </div>

          <div className="card-divider2">Termination Details</div>

          <OrderDetailsText_Field 
            name="Nominal"
            value={dealViewData.nominal}
            name2="Penalty Rate"
            value2={terminationData.penaltyRate}
            placeholder="Enter Penalty Rate"
            onInput={(e) => handleTerminationInputChange("penaltyRate", e.target.value)}
          />
          
          <OrderDetailsText_Field 
            name="New Rate"
            value={dealViewData.rate}
            name2="Tenor"
            value2={terminationData.amount}
            placeholder="Enter Amount"
            onInput={(e) => handleTerminationInputChange("amount", e.target.value)}
          />
          
          <div>
            <OrderDate_TxtField 
              name="Maturity Date"
              value={maturityDate}
              onDateChange={setMaturityDate}
              name2="Comment"
              value2={terminationData.comment}
              placeholder="Enter termination comment"
              onInput={(e) => handleTerminationInputChange("comment", e.target.value)}
            />
          </div>

          {/* Status Messages */}
          {saveError && (
            <div className="error-message bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {saveError}
            </div>
          )}
          
          {saveSuccess && (
            <div className="success-message bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
              Deal terminated successfully!
            </div>
          )}

          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}
              disabled={isSaving}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSaveTermination}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <FaSyncAlt className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave className="w-4 h-4 mr-2" /> 
                  Save Termination
                </>
              )}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MMRunningDealListGrid;
