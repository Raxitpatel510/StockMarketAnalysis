/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : AuthLayout.jsx

 Description:
 -------------
 Authentication Layout

 Responsibilities
 ----------------
 • Common Layout for Authentication Pages
 • Display Application Logo
 • Display Welcome Section
 • Render Authentication Pages using Outlet
==================================================================
*/


// ==========================================================
// React Router
// ==========================================================

import { Outlet } from "react-router-dom";


// ==========================================================
// Layout Component
// ==========================================================

function AuthLayout() {

    return (

        <div className="auth-layout">

            {/* ===========================================
                Left Section
            =========================================== */}

            <div className="auth-left">

                <h1>
                    📈 Stock Market Analysis
                </h1>

                <h2>
                    Welcome Back
                </h2>

                <p>
                    Analyze stocks, manage your portfolio,
                    predict future prices, and monitor the
                    market using Artificial Intelligence.
                </p>

            </div>


            {/* ===========================================
                Right Section
            =========================================== */}

            <div className="auth-right">

                <div className="auth-card">

                    <Outlet />

                </div>

            </div>

        </div>

    );

}


// ==========================================================
// Export Component
// ==========================================================

export default AuthLayout;