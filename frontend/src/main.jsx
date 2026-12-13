/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : main.jsx

 Description:
 -------------
 This is the entry point of the React application.

 Responsibilities:
 • Start the React application
 • Connect React with index.html
 • Provide Redux Store
 • Enable React Router
 • Load Global CSS
 • Enable Toast Notifications
 • Render the root App component

 Author  : Raxit Patel
 Version : 1.0.0
==================================================================
*/


/* ==============================================================
   React Library
   ============================================================== */

import React from "react";


/* ==============================================================
   React DOM
   Used to render React application into HTML DOM
   ============================================================== */

import ReactDOM from "react-dom/client";


/* ==============================================================
   React Router
   Enables page routing
   ============================================================== */

import { BrowserRouter } from "react-router-dom";


/* ==============================================================
   Redux Provider
   Makes Redux Store available throughout the application
   ============================================================== */

import { Provider } from "react-redux";


/* ==============================================================
   Redux Store
   ============================================================== */

import store from "./app/store";


/* ==============================================================
   Toast Notification Library
   ============================================================== */

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


/* ==============================================================
   Global CSS
   ============================================================== */

import "./index.css";


/* ==============================================================
   Root Component
   ============================================================== */

import App from "./App";


/* ==============================================================
   Get Root HTML Element

   React application will be rendered inside:

   <div id="root"></div>

   from index.html
   ============================================================== */

const rootElement = document.getElementById("root");


/* ==============================================================
   Safety Check
   Prevent application from starting if #root is missing
   ============================================================== */

if (!rootElement) {
    throw new Error(
        "Root element not found. Make sure index.html contains <div id=\"root\"></div>."
    );
}


/* ==============================================================
   Create React Root
   ============================================================== */

const root = ReactDOM.createRoot(rootElement);


/* ==============================================================
   Render React Application
   ============================================================== */

root.render(
    <React.StrictMode>

        {/* ======================================================
            Redux Provider
            Makes Redux Store available to all components
            ====================================================== */}

        <Provider store={store}>

            {/* ==================================================
                Browser Router
                Enables React Router throughout application
                ================================================== */}

            <BrowserRouter>

                {/* ==============================================
                    Main Application
                    ============================================== */}

                <App />


                {/* ==============================================
                    Global Toast Notification Container
                    ============================================== */}

                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    hideProgressBar={false}
                    newestOnTop
                    closeOnClick
                    pauseOnFocusLoss
                    pauseOnHover
                    draggable
                    theme="light"
                />

            </BrowserRouter>

        </Provider>

    </React.StrictMode>
);