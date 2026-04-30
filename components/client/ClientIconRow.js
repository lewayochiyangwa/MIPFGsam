import React, { useState, useEffect } from 'react';
import { 
  FaSyncAlt, 
  FaEdit, 
  FaTimes, 
  FaSave,
  FaBinoculars,
  FaFileAlt,
  FaSearch
} from 'react-icons/fa';
import { FiFile } from 'react-icons/fi';
import Modal from 'react-modal';
import { Button } from "@/components/ui/button";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Building, User } from 'lucide-react';
import SearchBoxField from "./SearchBoxField";
import ClientSearchGrid from "./ClientSearchGrid";
import './ClientIconRow.css';
import { useSelector } from "react-redux";
import { fetchClientcreationtypeParams } from '../reduxtuto/navigation/ClientCreatonTypeSlice';
import  { store } from '../reduxtuto/store';

if (typeof window !== 'undefined' && document.getElementById('__next')) {
  Modal.setAppElement('#__next');
}

const ClientIconRow = ({ selectedId, onSaveClient, onEditClick, editingClientBool, setEditingClient, setShowClientEdit, setShowClientsMain, onClientDataReceived }) => {
  // Log props when component mounts
    const permissionsParamsState = useSelector((state) => state.permissionsparams);
    const permissionsRawData = permissionsParamsState?.data || [];
  useEffect(
               () => {
                          console.log("📍 ClientIconRow component mounted");
                          console.log("✅ Received props in ClientIconRow:",
                             {
                                    setShowClientEdit: typeof setShowClientEdit,
                                    setEditingClient: typeof setEditingClient,
                                    setShowClientsMain: typeof setShowClientsMain
                            });
                          }, [setEditingClient, setShowClientEdit, setShowClientsMain]
);


        const [isModalOpen, setIsModalOpen] = useState(false);
        const [isSearchActive, setIsSearchActive] = useState(false);
        const [inputValue, setInputValue] = useState('');
        const [searchInput, setSearchInput] = useState("");
        const [apiData, setApiData] = useState([]);
        const [accountDetails, setAccountDetails] = useState(null);
        const [transactionDetails, setTransactionDetails] = useState(null);
        const [selectedAccountId, setSelectedAccountId] = useState(null);
        
     //  const [setEditingClient, setEditingClient] = useState(null);

        const handleInputChange = (e) => {
              setInputValue(e.target.value);
              if (isSearchActive) setIsSearchActive(false);
                 };

  // Search and API states


  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => {

    setIsModalOpen(false);
    setSearchInput('');
    setIsSearchActive(false);
       setInputValue("");
    setApiData([]);
  };


    const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const handleEditDeal = () => {
    console.log('Edit Deal clicked');
    if (onEditClick) {
      console.log('Enabling edit mode');
      onEditClick();
    }
  };

  const handleConfirmClick = async () => {
    console.log("Confirm button clicked, editingClientBool:", editingClientBool);
    if (onSaveClient) {
      try {
        await onSaveClient();
        console.log("Client saved successfully");
      } catch (error) {
        console.error("Error saving client:", error);
      }
    } else {
      console.log("No onSaveClient handler provided");
    }
  };

  const handleNewIndividual = () => {
    console.log("New Individual Client clicked");
     store.dispatch(fetchClientcreationtypeParams(false));
  };

  const handleNewCorporate = () => {
     //console.log("New Corporate Client clicked");
     store.dispatch(fetchClientcreationtypeParams(true));
  };

  const handleReject = () => {
    console.log("Rejecting transaction ID:", selectedId);
  };

  // ============ FIXED: Fetch account search data ============
  useEffect(() => {
    const fetchData = async () => {
      console.log("🔍 useEffect triggered - searchInput:", searchInput); // DEBUG
      
      if (!searchInput.trim()) {
        console.log("⚠️ Search input is empty, clearing data");
        setApiData([]);
        return;
      }

      const payload = {
        searchString: searchInput.trim(),
        client: true,
        counterparty: false,
        agent: false,
        stockbroker: false,
        bank: false,
        transferSecretary: false,
        gratuityEmployer: false,
        propertyManager: false,
        evaluator: false,
        conveyor: false,
        custodian: false
      };

      console.log("📤 SEARCH PAYLOAD →", payload);

      try {
        const response = await axios.post(
          getApiUrl(API_CONFIG.CLIENT.CLIENT_SEARCH),
          payload
        );

        console.log("📥 SEARCH RESPONSE →", response.data);

        if (response.data.status === "Ok") {
          const dataArray = response.data.data || [];
          console.log("✅ Setting apiData with", dataArray.length, "items:", dataArray);
          setApiData(dataArray);
        } else {
          console.warn("⚠️ API returned non-Ok status:", response.data);
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ SEARCH FAILED:", error.response?.data || error.message);
        setApiData([]);
      }
    };

    fetchData();
  }, [searchInput]); // Only dependency is searchInput

  // ============ FIXED: Fetch account details when selected ============
  useEffect(() => {
    const fetchAccountDetails = async () => {
      console.log("📋 Account details useEffect triggered - ID:", selectedAccountId);
      
      if (!selectedAccountId) {
        setAccountDetails(null);
        setTransactionDetails(null);
        return;
      }

      try {
        const accountPayload = {
          accountID: selectedAccountId,
        };

        console.log("📤 Fetching account details:", accountPayload);

        const accountResponse = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.ACCOUNT),
          accountPayload
        );

        if (accountResponse.data.status === "Ok" && 
            accountResponse.data.data && 
            accountResponse.data.data.length > 0) {
          setAccountDetails(accountResponse.data.data[0]);
          console.log("✅ Account Details:", accountResponse.data.data[0]);
        } else {
          console.warn("⚠️ No account details found");
          setAccountDetails(null);
        }


      } catch (error) {
        console.error("❌ Error fetching account details:", error);
        setAccountDetails(null);
        setTransactionDetails(null);
      }
    };

    fetchAccountDetails();
  }, [selectedAccountId]);

  // ============ FIXED: Handle account selection ============
  const handleAccountSelect = (selectedItem) => {
    console.log("🎯 Account selected:", selectedItem);
    if (selectedItem && selectedItem.ID) {
      setSelectedAccountId(selectedItem.ID);
    } else {
      setSelectedAccountId(null);
      setAccountDetails(null);
      setTransactionDetails(null);
    }
  };

  // ============ FIXED: Format data for SearchBoxField ============
  const products = apiData.map((item) => ({
    ID: item.id,
    Name: item.name || item.actualBalance || `Account ${item.availableBalance}`,
    name: item.name,
    accountTypeName: item.accountTypeName,
  }));

  console.log("🎨 Products array for SearchBoxField:", products);
 
 const hasClientControlEdit = permissionsRawData.some(item => (item.form === "TfrmClient" && item.control === "btnEdit"));
   console.log("🎨 True===:", !hasClientControlEdit ,!editingClientBool);
  const actions = [
    { 
      icon: FaBinoculars, 
      label: 'Search Data', 
      onClick: handleOpenModal,
      color: '#3498db'
    },
    { 
      icon: FaEdit, 
      label: 'Edit Dealx', 
      onClick: handleEditDeal,
      color: '#f39c12',
      disable: (!hasClientControlEdit)//!editingClientBool is to set fields to editable
    },
    { 
      icon: FaTimes, 
      label: 'Reject', 
      onClick: handleReject, 
      color: '#e74c3c',
      disable: !editingClientBool
    },
    { 
      icon: FaSave, 
      label: 'Confirm', 
      onClick: handleConfirmClick,
      color: '#27ae60',
      disable: !editingClientBool
    },
  ];

  return (
    <>
      <div className="icon-row-premium h-12">
        <div
          className="icon-button h-full"
          onClick={() => console.log('Refresh')}
          style={{ '--icon-color': '#3498db' }}
        >
          <FaSyncAlt className="icon" />
          <span className="tooltip">Refresh Data</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div
              className="icon-button h-full dropdown-trigger cursor-pointer"
              style={{ '--icon-color': '#9b59b6' }}
            >
              <FiFile className="icon" />
              <span className="tooltip">New Client</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48" align="start">
            <DropdownMenuLabel>New Client</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={handleNewIndividual}>
                <User className="w-4 h-4 mr-2" />
                Individual Client
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleNewCorporate}>
                <Building className="w-4 h-4 mr-2" />
                Corporate Client
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {actions.map((action, idx) => {
          const Icon = action.icon;
          const isDisabled = action.disable;
          return (
            <div
              key={idx}
              className={`icon-button h-full ${isDisabled ? 'disabled opacity-50 cursor-not-allowed' : ''}`}
              onClick={!isDisabled ? action.onClick : undefined}
              style={{ '--icon-color': action.color }}
              title={isDisabled ? 'Disabled - Select a client to enable' : action.label}
            >
              <Icon className="icon" />
              <span className="tooltip">{action.label}</span>
            </div>
          );
        })}
      </div>

       <Modal
          isOpen={isModalOpen}
          onRequestClose={handleCloseModal}
          className="enterprise-modal"
          overlayClassName="enterprise-modal-overlay"
          closeTimeoutMS={300}
        >
          <div className="modal-header">
            <h2 className="modal-title">
              <FaFileAlt /> Client Search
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
  
            {isSearchActive && (
              <ClientSearchGrid 
                inputed={inputValue}
                setEditingClient={setEditingClient}
                setShowClientEdit={setShowClientEdit}
                setShowClientsMain={setShowClientsMain}
                onCloseModal={handleCloseModal}
                onClientDataReceived={onClientDataReceived}
              />
            )}

          </div>
        </Modal>
    </>
  );
};

export default ClientIconRow;