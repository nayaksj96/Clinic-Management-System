// frontend/src/components/Modal.jsx
import React from 'react';
import ReactDOM from 'react-dom';
import './Modal.css'; // Create this CSS file

const Modal = ({ children, isOpen, onClose }) => {
  if (!isOpen) return null;

  // Ensure the modal root element exists
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) {
    console.error("Modal root element not found! Make sure you have <div id='modal-root'></div> in your index.html");
    return null;
  }

  return ReactDOM.createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {children}
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
      </div>
    </div>,
    modalRoot // This is the DOM node where the modal will be rendered
  );
};

export default Modal;