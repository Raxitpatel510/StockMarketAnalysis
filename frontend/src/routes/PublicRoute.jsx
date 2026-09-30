/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : PublicRoute.jsx

 Description:
 -------------
 Controls access to public pages.

 Responsibilities
 ----------------
 • Allow Guest Users
 • Prevent Logged-in Users from accessing Login/Register
 • Redirect Logged-in Users to Dashboard
==================================================================
*/


// ==========================================================
// React Router
// ==========================================================

import { Navigate } from "react-router-dom";


// ==========================================================
// Constants
// ==========================================================

import { STORAGE_KEYS } from "../utils/constants";


// ==========================================================
// Public Route Component
// ==========================================================

function PublicRoute({ children }) {

    // ==============================================
    // Get Access Token
    // ==============================================

    const token = localStorage.getItem(
        STORAGE_KEYS.ACCESS_TOKEN
    );


    // ==============================================
    // User Already Logged In
    // ==============================================

    if (token) {

        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );

    }


    // ==============================================
    // Guest User
    // ==============================================

    return children;

}


// ==========================================================
// Export Component
// ==========================================================

export default PublicRoute;