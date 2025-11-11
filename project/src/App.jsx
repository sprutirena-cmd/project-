import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";

import Layout from "./components/Layout.jsx";
import Login from "./components/Login.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Orders from "./components/Orders.jsx";
import Products from "./components/Products.jsx";
import Coupons from "./components/Coupons.jsx";
import Reports from "./components/Reports.jsx";
import Notifications from "./components/Notifications.jsx";
import Settings from "./components/Settings.jsx";
import Profile from "./components/Profile.jsx";
import PrivateRoute from "./components/PrivateRoute.jsx";

import { NotificationProvider } from "./context/NotificationContextProvider.jsx";
import { useNotificationContext } from "./context/useNotificationContext.js";

import { loginSuccess, logout } from "./redux/slices/authSlice.js";

// ------------------ App Wrapper ------------------
function AppWrapper() {
  return (
    <Router>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </Router>
  );
}

// ------------------ Main App ------------------
function App() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // 🟢 Redux Auth State
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [currentPage, setCurrentPage] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(false);
  const [completedOrdersToday, setCompletedOrdersToday] = useState(0);
  const [statsRefreshTrigger, setStatsRefreshTrigger] = useState(0);
  const [productsPage, setProductsPage] = useState(1);
  const [productsPerPage] = useState(50);

  // 🟢 Notification Context
  const {
    notifications: notificationsList,
    unreadCount,
    markAllRead,
    refreshTrigger,
  } = useNotificationContext();

  // ------------------ Force re-render on global refresh ------------------
  const [, setTick] = useState(0);
  useEffect(() => {
    setTick((prev) => prev + 1);
  }, [refreshTrigger]);

  // ------------------ Verify Auth from Server ------------------
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/auth/verify", {
  withCredentials: true,
});


        if (res.data.success && res.data.user) {
          dispatch(
            loginSuccess({
              user: res.data.user,
              role: "admin",
            })
          );
          navigate("/dashboard");
        } else {
          dispatch(logout());
        }
      } catch (err) {
        console.error("Auth verification failed:", err);
        dispatch(logout());
      }
    };
    verifyAuth();
  }, [dispatch, navigate]);

  // ------------------ Login / Logout ------------------
  const handleLogin = (user) => {
    dispatch(
      loginSuccess({
        user,
        role: "admin",
      })
    );
    navigate("/dashboard");
  };

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/logout", {}, { withCredentials: true });

      dispatch(logout());
      setCurrentPage("dashboard");
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // ------------------ Other Handlers ------------------
  const handleToggleTheme = () => setDarkMode((prev) => !prev);
  const handleDeliveredUpdate = (count) => setCompletedOrdersToday(count);
  const handleStatsRefresh = () => setStatsRefreshTrigger((prev) => prev + 1);

  // ------------------ Render Current Page ------------------
  const renderCurrentPage = () => {
    switch (currentPage) {
      case "dashboard":
        return (
          <Dashboard
            onPageChange={setCurrentPage}
            deliveredCount={completedOrdersToday}
            onStatsRefresh={handleStatsRefresh}
          />
        );
      case "orders":
        return (
          <Orders
            onDeliveredUpdate={handleDeliveredUpdate}
            onStatsRefresh={handleStatsRefresh}
          />
        );
      case "products":
        return (
          <Products
            statsRefreshTrigger={statsRefreshTrigger}
            page={productsPage}
            limit={productsPerPage}
            setPage={setProductsPage}
          />
        );
      case "coupons":
        return <Coupons />;
      case "reports":
        return <Reports />;
      case "notifications":
        return (
          <Notifications
            notificationsList={notificationsList}
            markAllRead={markAllRead}
          />
        );
      case "settings":
        return <Settings />;
      case "profile":
        return <Profile adminUser={user} />;
      default:
        return (
          <Dashboard
            onPageChange={setCurrentPage}
            deliveredCount={completedOrdersToday}
            onStatsRefresh={handleStatsRefresh}
          />
        );
    }
  };

  // ------------------ Routes ------------------
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<Login onLogin={handleLogin} />} />

      {/* Protected routes */}
      <Route
        path="/*"
        element={
          <PrivateRoute isAuthenticated={isAuthenticated}>
            <Layout
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              onLogout={handleLogout}
              notifications={unreadCount}
              darkMode={darkMode}
              onToggleTheme={handleToggleTheme}
            >
              {renderCurrentPage()}
            </Layout>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

export default AppWrapper;


          
          