/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : AppRoutes.jsx
==================================================================
*/

import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import PublicRoute from "./PublicRoute";

import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";

import Dashboard from "../pages/dashboard/Dashboard";
import Portfolio from "../pages/portfolio/Portfolio";
import StockList from "../pages/stocks/StockList";
import StockDetails from "../pages/stocks/StockDetails";
import Watchlist from "../pages/watchlist/Watchlist";
import Market from "../pages/market/Market";
import Prediction from "../pages/prediction/Prediction";
import Profile from "../pages/profile/Profile";
import Settings from "../pages/settings/Settings";
import AccountStatement from "../pages/account/AccountStatement";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Public Routes */}
            <Route
                element={
                    <PublicRoute>
                        <AuthLayout />
                    </PublicRoute>
                }
            >
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>

            {/* Private Routes */}
            <Route
                element={
                    <PrivateRoute>
                        <DashboardLayout />
                    </PrivateRoute>
                }
            >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/stocks" element={<StockList />} />
                <Route path="/stocks/:symbol" element={<StockDetails />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/market" element={<Market />} />
                <Route path="/prediction" element={<Prediction />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/account" element={<AccountStatement />} />
            </Route>

            {/* 404 Route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default AppRoutes;