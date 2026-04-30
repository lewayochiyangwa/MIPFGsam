import React, { useState, useEffect } from 'react';
import { 
  FaSyncAlt, 
  FaEdit, 
  FaTimes, 
  FaCheck, 
  FaSearch, 
  FaFileAlt,
  FaCalculator,
  FaSave,
  FaBan
} from 'react-icons/fa';
import { FiFile } from 'react-icons/fi';
import Modal from 'react-modal';
import { useDispatch, useSelector } from 'react-redux';
import GenericTabs from '../generic_tabs/GenericTabs';
import OrderDetailsTexts2 from '../orders/OrderDetailsTexts2';
import CounterSearchGrid from '../searchbox/CounterSearchGrid';
import './IconRow.css';

// Set app element for accessibility - handle Next.js
if (typeof window !== 'undefined' && document.getElementById('__next')) {
  Modal.setAppElement('#__next');
}

const IconRow = ({ selectedId }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  const count = useSelector(state => state.counter.value);
  const accountDetails = useSelector(state => state.accountdetails.value);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue('');
    setIsSearchActive(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    if (isSearchActive) setIsSearchActive(false);
  };

  const handleConfirm = () => {
    console.log("Confirming transaction ID:", selectedId);
  };

  const handleReject = () => {
    console.log("Rejecting transaction ID:", selectedId);
  };

  const actions = [
    { icon: FaSyncAlt, label: 'Refresh Data', onClick: () => console.log('Refresh') },
    { icon: FiFile, label: 'View Details', onClick: handleOpenModal },
    { icon: FaEdit, label: 'Edit Deal', onClick: () => console.log('Edit') },
    { icon: FaTimes, label: 'Reject', onClick: handleReject, color: '#e74c3c' },
    { icon: FaCheck, label: 'Confirm', onClick: handleConfirm, color: '#27ae60' },
  ];

  return (
    <>
      {/* Premium Icon Row */}
      <div className="icon-row-premium">
        {actions.map((action, idx) => {
          const Icon = action.icon;
          return (
            <div
              key={idx}
              className="icon-button"
              onClick={action.onClick}
              style={{ '--icon-color': action.color || '#3498db' }}
            >
              <Icon className="icon" />
              <span className="tooltip">{action.label}</span>
            </div>
          );
        })}
      </div>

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
            <FaFileAlt /> Deal Details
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
              value={count.accountNo || '—'}
              name2="Order Limit"
              value2={accountDetails?.data?.[0]?.creditLimit?.toFixed(2) || '0.00'}
            />
            <OrderDetailsTexts2
              name="Security Value"
              value={accountDetails?.data?.[0]?.securityValue?.toFixed(2) || '0.00'}
              name2="Cover Value"
              value2={accountDetails?.data?.[0]?.coverValue?.toFixed(2) || '0.00'}
            />
            <OrderDetailsTexts2
              name="Currency"
              value={count.currCode || '—'}
              name2="Book Size Limit"
              value2={accountDetails?.data?.[0]?.actualCredit?.toFixed(2) || '0.00'}
            />
          </div>

          {/* Tabs */}
          <div className="tabs-container">
            <GenericTabs />
          </div>

          {/* Calculation Summary */}
          <div className="calculation-summary">
            <h3>
              <FaCalculator /> Calculation Summary
            </h3>
          </div>

          {/* Action Buttons */}
          <div className="modal-actions">
            <button className="btn-calculate">
              <FaCalculator /> Calculate
            </button>
            <button className="btn-save">
              <FaSave /> Save
            </button>
            <button className="btn-cancel" onClick={handleCloseModal}>
              <FaBan /> Cancel
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default IconRow;