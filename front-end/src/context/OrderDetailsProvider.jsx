import React from "react";

import { OrderDetailsContext } from "./OrderDetailsContext";

export const OrderDetailsProvider = ({ children }) => {
  const [currentOrder, setCurrentOrder] = React.useState(null);

  const openDetails = React.useCallback((order) => {
    setCurrentOrder(order);
  }, []);

  const closeDetails = React.useCallback(() => {
    setCurrentOrder(null);
  }, []);

  const value = React.useMemo(
    () => ({
      isDetailsOpen: currentOrder !== null,
      currentOrder,
      openDetails,
      closeDetails,
    }),
    [currentOrder, openDetails, closeDetails],
  );

  return (
    <OrderDetailsContext.Provider value={value}>
      {children}
    </OrderDetailsContext.Provider>
  );
};
