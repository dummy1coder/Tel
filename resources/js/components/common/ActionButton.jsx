import React from "react";

const ActionButton = ({ children, disabled, onClick }) => {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={`mt-2 px-4 py-2 rounded-xl text-white transition ${
        disabled
          ? "bg-gray-300 cursor-not-allowed"
          : "bg-blue-600 hover:bg-blue-700"
      }`}
      title={disabled ? "Your account is pending approval" : ""}
    >
      {children}
    </button>
  );
};

export default ActionButton;
