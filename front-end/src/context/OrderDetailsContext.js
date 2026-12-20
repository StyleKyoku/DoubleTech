import { createContext, useContext } from "react";

export const OrderDetailsContext = createContext(null);

export const useOrderDetails = () => {
  const context = useContext(OrderDetailsContext);
  if (!context) {
    throw new Error(
      "useOrderDetails must be used within an OrderDetailsProvider",
    );
  }
  return context;
};
