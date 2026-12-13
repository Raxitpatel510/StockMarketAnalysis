/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : PrivateRoute.jsx

 Description:
 -------------
 Protects private pages from unauthorized users.

 Responsibilities
 ----------------
 • Check Login Status
 • Verify Access Token
 • Redirect Unauthenticated User
 • Render Protected Content
==================================================================
*/


// ==========================================================
// React Router Imports
// ==========================================================

import { Navigate } from "react-router-dom";


// ==========================================================
// Constants
// ==========================================================

import { STORAGE_KEYS } from "../utils/constants";


// ==========================================================
// Private Route Component
// ==========================================================

function PrivateRoute({ children }) {

    // ==============================================
    // Check Login Token
    // ==============================================

    const token = localStorage.getItem(
        STORAGE_KEYS.ACCESS_TOKEN
    );


    // ==============================================
    // User Not Logged In
    // ==============================================

    if (!token) {

        return <Navigate to="/login" replace />;

    }


    // ==============================================
    // User Logged In
    // ==============================================

    return children;

}


// ==========================================================
// Export
// ==========================================================

export default PrivateRoute;