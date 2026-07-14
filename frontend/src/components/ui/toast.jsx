import React, { useEffect } from "react";

const Toast = ({ title, description, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000); // auto-close after 3 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-5 right-5 z-50 w-[300px] rounded-lg bg-white border border-gray-200 shadow-lg p-4">
      <h4 className="text-md font-semibold text-gray-900">{title}</h4>
      {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
    </div>
  );
};

export default Toast;
