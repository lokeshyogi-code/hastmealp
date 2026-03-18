import React, { useState } from "react";

interface LoadingButtonProps {
  children: React.ReactNode;
  onClick: () => Promise<void> | void;
  className?: string;
}

export const LoadingButton: React.FC<LoadingButtonProps> = ({ children, onClick, className }) => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      await onClick();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={className}
      onClick={handleClick}
      disabled={loading}
      style={{ position: "relative", opacity: loading ? 0.7 : 1 }}
    >
      {loading ? (
        <span>Loading...</span>
      ) : (
        children
      )}
    </button>
  );
};
