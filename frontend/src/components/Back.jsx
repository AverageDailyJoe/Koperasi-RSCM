import React from 'react';
import { useNavigate } from 'react-router-dom';

const BackButton = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1); // This will take the user back to the previous page
  };

  return (
    <button onClick={handleBack} className="btn">
      Back
    </button>
  );
};

export default BackButton;