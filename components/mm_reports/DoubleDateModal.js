"use client";

import Modal from "react-modal";
import { useState, useEffect } from "react";
import { FaBan, FaFileAlt, FaPrint, FaTimes } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import InLineDatePickerFields from "@/components/orders/InLineDatePickerFields";

const DoubleDateModal = (props) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dates, setDates] = useState({
    startDate: props.initialStartDate || null,
    endDate: props.initialEndDate || null,
  });

  // Update internal state when props change
  useEffect(() => {
    setDates({
      startDate: props.initialStartDate || null,
      endDate: props.initialEndDate || null,
    });
  }, [props.initialStartDate, props.initialEndDate]);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    
    // Reset dates when closing if specified
    if (props.resetOnClose) {
      setDates({
        startDate: props.initialStartDate || null,
        endDate: props.initialEndDate || null,
      });
    }
    
    if (props.onClose) {
      props.onClose();
    }
  };

  const handleSave = () => {
    if (props.onSave) {
      // Pass both start and end dates to the save function
      const datesToPass = {
        startDate: isControlled && props.startValue !== undefined ? props.startValue : dates.startDate,
        endDate: isControlled && props.endValue !== undefined ? props.endValue : dates.endDate,
      };
      props.onSave(datesToPass);
    }
    handleCloseModal();
  };

  const handleDateChange = (field) => (date) => {
    setDates((prev) => ({ ...prev, [field]: date }));
    
    // Optional: Call onChange prop if provided
    if (props.onChange) {
      props.onChange(field, date, dates);
    }
  };

  // Determine if we're in controlled mode
  const isControlled = props.isOpen !== undefined;
  const modalIsOpen = isControlled ? props.isOpen : isModalOpen;
  
  // Get current date values based on mode
  const currentStartDate = isControlled && props.startValue !== undefined 
    ? props.startValue 
    : dates.startDate;
    
  const currentEndDate = isControlled && props.endValue !== undefined 
    ? props.endValue 
    : dates.endDate;

  // Validate dates (optional: end date shouldn't be before start date)
  const isDateInvalid = currentStartDate && currentEndDate && 
    new Date(currentEndDate) < new Date(currentStartDate);

  return (
    <>
      {/* Optional trigger button if you want the modal to have its own trigger */}
      {!isControlled && props.trigger && (
        <div onClick={handleOpenModal} className="cursor-pointer">
          {props.trigger}
        </div>
      )}
      
      <Modal
        isOpen={modalIsOpen}
        onRequestClose={isControlled ? (props.onClose || handleCloseModal) : handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> {props.title || "Select Dates"}
          </h2>
          <button 
            className="modal-close-btn" 
            onClick={isControlled ? (props.onClose || handleCloseModal) : handleCloseModal}
            aria-label="Close"
          >
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Add your modal content here */}
          {props.children}
          
          {/* Date Pickers */}
          <div className="inline-row my-4 space-y-4">
            <InLineDatePickerFields
              name={props.startFieldLabel || "Select Start Date"}
              value={currentStartDate}
              onDateChange={
                isControlled && props.onStartDateChange 
                  ? props.onStartDateChange 
                  : handleDateChange("startDate")
              }
              placeholder={props.startPlaceholder || "Select start date"}
              dateFormat={props.dateFormat || "dd/MM/yyyy"}
              disabled={props.disabled}
              className={isDateInvalid ? "border-red-500" : ""}
            />

            <InLineDatePickerFields
              name={props.endFieldLabel || "Select End Date"}
              value={currentEndDate}
              onDateChange={
                isControlled && props.onEndDateChange 
                  ? props.onEndDateChange 
                  : handleDateChange("endDate")
              }
              placeholder={props.endPlaceholder || "Select end date"}
              dateFormat={props.dateFormat || "dd/MM/yyyy"}
              disabled={props.disabled}
              className={isDateInvalid ? "border-red-500" : ""}
            />
            
            {isDateInvalid && (
              <p className="text-red-500 text-sm mt-2">
                End date cannot be earlier than start date.
              </p>
            )}
          </div>
          
          <div className="modal-actions flex gap-2 justify-end mt-6">
            <ShadcnButton 
              variant="outline" 
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={isControlled ? (props.onClose || handleCloseModal) : handleCloseModal}
              type="button"
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton 
              size="sm" 
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={isControlled ? (props.onSave || handleSave) : handleSave}
              disabled={props.disableSave || isDateInvalid || false}
              type="button"
            >
              <FaPrint className="w-4 h-4 mr-2" /> 
              {props.saveLabel || "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </>
  );
};

// Optional: Add prop types for better development experience
DoubleDateModal.defaultProps = {
  initialStartDate: null,
  initialEndDate: null,
  title: "Select Dates",
  resetOnClose: false,
  disabled: false,
  disableSave: false,
};

export default DoubleDateModal;