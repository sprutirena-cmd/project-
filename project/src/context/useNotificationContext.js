import { useContext } from "react";
import { NotificationContext } from "./NotificationContextProvider";

export const useNotificationContext = () => {
  return useContext(NotificationContext);
};


