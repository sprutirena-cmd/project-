import React, { createContext, useContext } from "react";
import useNotifications from "../hooks/useNotifications.js";

// ✅ export the context so other files can import it
export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const notificationData = useNotifications();

  return (
    <NotificationContext.Provider value={notificationData}>
      {children}
    </NotificationContext.Provider>
  );
};

// ✅ export the hook (keep it here — this is clean)
export const useNotificationContext = () => useContext(NotificationContext);




