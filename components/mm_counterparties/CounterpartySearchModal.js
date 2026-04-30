import { useState, useEffect, useRef } from "react";
import Modal from "react-modal";
import {
  DataGrid, Column, Selection, FilterRow,
  SearchPanel, Scrolling, Paging,
} from "devextreme-react/data-grid";
import { FaSearch, FaTimes } from "react-icons/fa";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "devextreme/dist/css/dx.light.css";
import "../client/ClientIconRow.css";

if (typeof window !== "undefined") {
  try { Modal.setAppElement("#root"); } catch (_) {}
}

const CounterpartySearchModal = ({ isOpen, onClose, onSelect }) => {
  const [searchText, setSearchText]   = useState("");
  const [results, setResults]         = useState([]);
  const [loading, setLoading]         = useState(false);
  const [searched, setSearched]       = useState(false);
  const inputRef                      = useRef(null);

  // Focus + reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchText("");
      setResults([]);
      setSearched(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Debounced search on every keystroke (300 ms)
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (searchText.trim()) doSearch(searchText.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText, isOpen]);

  const doSearch = async (text) => {
    setLoading(true);
    setSearched(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.CLIENT.CLIENT_SEARCH), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          searchString:      text,
          client:            false,
          counterparty:      true,
          agent:             false,
          stockbroker:       false,
          bank:              false,
          transferSecretary: false,
          gratuityEmployer:  false,
          propertyManager:   false,
          evaluator:         false,
          conveyor:          false,
          custodian:         false,
        }),
      });
      const json = await res.json();
      setResults(json?.data || []);
    } catch (e) {
      console.error("Counterparty search failed:", e);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    doSearch(searchText);
  };

  const handleRowClick = async (e) => {
    const id = e.data?.id;
    if (!id) return;
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.CLIENT.COUNTERPARTY_VIEW), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ counterpartyID: id }),
      });
      const json = await res.json();
      const detail = json?.data?.[0];
      if (detail) onSelect(detail);
    } catch (e) {
      console.error("CounterpartyView fetch failed:", e);
      onSelect(e.data);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className="enterprise-modal"
      overlayClassName="enterprise-modal-overlay"
      closeTimeoutMS={200}
    >
      <div className="modal-header">
        <h2 className="modal-title">
          <FaSearch style={{ marginRight: 8 }} /> Search Counterparty
        </h2>
        <button className="modal-close-btn" onClick={onClose}>
          <FaTimes />
        </button>
      </div>

      <div className="modal-body">
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-input-group">
            <FaSearch className="search-icon" />
            <input
              ref={inputRef}
              type="text"
              className="search-input"
              placeholder="Search by name, code or client no…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <button type="submit" className="search-btn" disabled={loading}>
              {loading ? "Searching…" : "Search"}
            </button>
          </div>
        </form>

        {searched && (
          <DataGrid
            dataSource={results}
            keyExpr="id"
            showBorders={true}
            hoverStateEnabled={true}
            onRowClick={handleRowClick}
            height={380}
            noDataText={loading ? "Loading…" : "No counterparties found"}
          >
            <Paging    defaultPageSize={20} />
            <Scrolling mode="virtual" />
            <FilterRow visible={true} />
            <SearchPanel visible={true} />
            <Selection mode="single" />

            <Column dataField="name"                caption="Name"            minWidth={180} />
            <Column dataField="clientNo"            caption="Client No"       width={100} />
            <Column dataField="emailAddress"        caption="Email"           width={200} />
            <Column dataField="phoneNo"             caption="Phone"           width={120} />
            <Column dataField="physicalCityName"    caption="City"            width={110} />
            <Column dataField="physicalCountryName" caption="Country"         width={110} />
          </DataGrid>
        )}
      </div>
    </Modal>
  );
};

export default CounterpartySearchModal;
