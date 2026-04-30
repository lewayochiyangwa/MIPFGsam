import React, {useCallback, useEffect, useState} from 'react';
import 'devextreme/dist/css/dx.light.css';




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
    Export
} from 'devextreme-react/data-grid';
import { Button } from 'devextreme-react/button';

import { Workbook } from 'exceljs';
import saveAs from 'file-saver';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { jsPDF } from 'jspdf';
import { exportDataGrid as exportDataGridToPdf} from 'devextreme/pdf_exporter';
import axios from "axios";
import "../../grid/App.css";
import {useDispatch, useSelector} from "react-redux";
import {incrementByAmount} from "../../reduxtuto/counter/CounterSlice";
import {store} from "../../reduxtuto/store";
import {fetchAccountDetails} from "../../reduxtuto/counter/AccountDetailsSlice";

import API_CONFIG, { getApiUrl } from '@/config/apiConfig';

const exportFormats = ['xlsx', 'pdf'];

function SelectedEmployee(props) {
    if(props.employee) {
        return (
            <p id="selected-employee">
                Selected employee: {props.employee.FullName}
            </p>
        );
    }
    return null;
}
function DetailSection(props) {
    const employee = props.data.data;
    return (
        <div>
            <img
                className="employee-photo"
                alt={employee.Currency}
                src={employee.Photo}
            />
            <p className="employee-notes">{employee.Notes}</p>
        </div>
    );
}



function exportGrid(e) {
    if (e.format === 'xlsx') {
        const workbook = new Workbook();
        const worksheet = workbook.addWorksheet("Main sheet");
        exportDataGrid({
            worksheet: worksheet,
            component: e.component,
        }).then(function() {
            workbook.xlsx.writeBuffer().then(function(buffer) {
                saveAs(new Blob([buffer], { type: "application/octet-stream" }), "DataGrid.xlsx");
            });
        });
        e.cancel = true;
    }
    else if (e.format === 'pdf') {
        const doc = new jsPDF();
        exportDataGridToPdf({
            jsPDFDocument: doc,
            component: e.component,
        }).then(() => {
            doc.save('DataGrid.pdf');
        });
    }
}

function AllocationInternalOrderSearchGrid(props) {

    const [selectedEmployee, setSelectedEmployee] = useState();
    const [expanded, setExpanded] = useState(true);
    const [gridRowClicked, setgridRowClicked] = useState(true);

    const BrokerDetails = useSelector((state) => state.counter);
    const eqAllocateCounterTracker = useSelector((state) => state.counter);

    const selectEmployee = useCallback((e) => {
        e.component.byKey(e.currentSelectedRowKeys[0]).done(employee => {
            setSelectedEmployee(employee);
            setgridRowClicked(false);
            console.log("this is it"+employee.id)
            store.dispatch(incrementByAmount(employee));

            // Call parent callback if provided
            if (props.onSelectBroker) {
                props.onSelectBroker(employee);
            }

            console.log("Selected Employee  kkkkkkkkkkkkk:", employee);
              console.log("Selected Employee  kkkkkkkkkkkkk:", eqAllocateCounterTracker);
            // Create the payload object
            const payload = {
                accountID: employee.id,
                valueDate: new Date().toISOString(),
                counterID: BrokerDetails?.value?.counter || 0//BrokerDetails?.value[0].custodialGroup || 0
            };

            console.log("📋 UUUUU:", JSON.stringify(payload));
            // Consume the endpoint using Axios
            axios.post(getApiUrl(API_CONFIG.EQUITIES.EQInternalOrderAllocationView), payload, {
                headers: {
                    "Content-Type": "application/json"
                }
            })
                .then(response => {

                    store.dispatch(fetchAccountDetails(response.data.data));
                    console.log("ZZZZ++Endpoint response:", response.data.data);
                })
                .catch(error => {
                    // Handle any errors that occurred during the request
                    console.error("Error:", error);
                });
        });
    }, [props]);

    const [apiData, setApiData] = useState([]);



    useEffect(() => {
        const fetchData = async () => {
            try {
               // console.log("Passed Employee", BrokerDetails?.value[0].custodialGroup);
                 console.log("Passed Employee", BrokerDetails);
                // ===== POSTMAN TEST PAYLOAD =====
                const accountSearchPayload = {
                    accountTypeName: "",
                    searchString: props.inputed,
                    valueDate: new Date().toISOString(),
                    eqAllowAllocation: true,
                    eqAllowTransaction: false,
                    eqAllowSettlement: false,
                    mmAllowPlacement: false,
                    mmAllowAllocation: false,
                    mmAllowTransaction: false,
                    mmAllowSettlement: false,
                    utAllowAllocation: false,
                    utAllowTransaction: false,

                    positiveBalances: false,
                    useCustodialGroup: true,
                    custodialGroup: BrokerDetails?.value?.custodialGroup|| 0,// BrokerDetails?.value[0].custodialGroup|| 0,
                    currencyID: 0,

                    eqAllowStatement: false,
                    mmAllowStatement: false,
                    utAllowStatement: false,
                    prAllowAllocation: false,

                    prAllowTransaction: false,
                    prAllowSettlement: false,
                    prAllowStatement: false,
                    usedOnly: false
                
                };
                // Log the payload for debugging/copying to Postman
                console.log("📋 POSTMAN TEST PAYLOAD:", JSON.stringify(accountSearchPayload, null, 2));

                const response = await axios.post(getApiUrl(API_CONFIG.ORDERS.ACCOUNT_SEARCH), accountSearchPayload);

                setApiData(response.data.data);
                console.log(response.data.data);
                console.log("muno mama mahure"+props.inputed);
                console.log(props.inputed);
            } catch (error) {
                console.error(error);
            }
        };

        fetchData().then(r => console.log(r));
    }, [props.inputed]);




    return (
        gridRowClicked? <div className="App">
            {console.log("what the fuck"+" "+gridRowClicked)}

            <DataGrid
                id="dataGridCounterSearch"
                dataSource={apiData}
                keyExpr="id"
                allowColumnResizing={true}
                columnAutoWidth={true}
                allowColumnReordering={true}
                onSelectionChanged={selectEmployee}
                onExporting={exportGrid}>
                <ColumnChooser enabled={true} mode="select" />
                <Column dataField="accountNo" allowHiding={true}>
                    <RequiredRule />
                </Column>
                <Column dataField="name" allowHiding={true}>
                    <RequiredRule />
                </Column>
                <Column dataField="custodialGroupName" allowHiding={true}>
                    <RequiredRule />
                </Column>
                <Column dataField="currCode" allowHiding={true}>
                    <RequiredRule />
                </Column>
                <Column dataField="accountTypeName" allowHiding={true}>
                    <RequiredRule />
                </Column>
                <Column dataField="actualBalance" allowHiding={true}>
                    <RequiredRule />
                </Column>
                <Column dataField="availableBalance" allowHiding={true}>
                    <RequiredRule />
                </Column>

                 

                 <Column dataField="emailAddress" allowHiding={true}>
                    <RequiredRule />
                </Column>
                <Column dataField="emailAddress2" allowHiding={true}>
                    <RequiredRule />
                </Column>

                

               { /* <Column dataField="City" />
                <Column
                    dataField="Country"
                    groupIndex={0}
                    sortOrder="asc">
                    <RequiredRule />
                </Column>
                <Column dataField="Address" />
                <Column dataField="HomePhone" />
                <Column dataField="PostalCode" visible={false} />*/}
                <ColumnFixing enabled={true} />
                <FilterRow visible={true} />
                <SearchPanel visible={true} />

                <Selection mode="single" />



                <Toolbar>
                    <Item name="groupPanel" />
                    <Item location="after">
                        <Button
                            text={expanded ? 'Collapse All' : 'Expand All'}
                            width={136}
                            onClick={() => setExpanded(prevExpanded => !prevExpanded)}
                        />
                    </Item>
                    <Item name="addRowButton" showText="always" />
                    {/* <Item name="exportButton" />*/}
                    <Item name="columnChooserButton" />
                    <Item name="searchPanel" />
                </Toolbar>

                <Export enabled={true} formats={exportFormats} />
            </DataGrid>

            <SelectedEmployee employee={selectedEmployee} />
        </div>: null
    );
}

export default AllocationInternalOrderSearchGrid;
