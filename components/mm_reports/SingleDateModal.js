"use client";

import Modal from "react-modal";
import { useState } from "react";
import { FaBan, FaFileAlt, FaPrint, FaSave, FaTimes } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import InLineDatePickerFields from "@/components/orders/InLineDatePickerFields";

const SingleDateModal = (props) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dates, setDates] = useState({
    inceptionDate: props.initialDate || null, // Accept initial date from props
  });

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Reset date when closing
    if (props.resetOnClose) {
      setDates({ inceptionDate: props.initialDate || null });
    }
    if (props.onClose) {
      props.onClose();
    }
  };

  const handleSave = () => {
    if (props.onSave) {
      // Pass the selected date(s) to the save function
      props.onSave(dates);
    }
    handleCloseModal();
  };

  const handleDateChange = (field) => (date) => {
    setDates((prev) => ({ ...prev, [field]: date }));
    
    // Optional: Call onChange prop if provided
    if (props.onChange) {
      props.onChange(field, date);
    }
  };

  // Determine if we're in controlled mode
  const isControlled = props.isOpen !== undefined;
  const modalIsOpen = isControlled ? props.isOpen : isModalOpen;
  
  // Get the current date value (could be from props in controlled mode)
  const currentDate = isControlled && props.value !== undefined 
    ? props.value 
    : dates.inceptionDate;

  return (
    <>
      {/* Optional trigger button if you want the modal to have its own trigger */}
      {!isControlled && props.trigger && (
        <div onClick={handleOpenModal}>
          {props.trigger}
        </div>
      )}
      
      <Modal
        isOpen={modalIsOpen}
        onRequestClose={isControlled ? (props.onClose || handleCloseModal) : handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> {props.title || "Select Date"}
          </h2>
          <button 
            className="modal-close-btn" 
            onClick={isControlled ? (props.onClose || handleCloseModal) : handleCloseModal}
          >
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Add your modal content here */}
          {props.children}
          
          {/* Date Picker */}
          <div className="inline-row my-4">
            <InLineDatePickerFields
              name={props.fieldLabel || "Select Date"}
              value={currentDate}
              onDateChange={isControlled ? props.onDateChange : handleDateChange("inceptionDate")}
              placeholder={props.placeholder || "Select a date"}
              dateFormat={props.dateFormat || "dd/MM/yyyy"}
              disabled={props.disabled}
            />
          </div>
          
          <div className="modal-actions flex gap-2 justify-end mt-6">
            <ShadcnButton 
              variant="outline" 
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={isControlled ? (props.onClose || handleCloseModal) : handleCloseModal}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton 
              size="sm" 
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={isControlled ? (props.onSave || handleSave) : handleSave}
              disabled={props.disableSave || false}
            >
              <FaPrint className="w-4 h-4 mr-2" /> {props.saveLabel || "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default SingleDateModal;