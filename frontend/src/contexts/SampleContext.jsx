/* eslint-disable react/prop-types */
import { createContext, useState } from "react";

// Post context to be used in useContext hook
export const SampleContext = createContext();

const SampleProvider = ({ children }) => {
  // Posts global state
  const [samples, setSamples] = useState([]);

  // Return a custom component to expose Post state to the children components
  return (
    <SampleContext.Provider value={{ samples, setSamples }}>
      {children}
    </SampleContext.Provider>
  );
};

export default SampleProvider;
