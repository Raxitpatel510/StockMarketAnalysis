/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : store.js

 Description:
 -------------
 Redux Store Configuration

 Responsibilities
 ----------------
 • Configure Redux Store
 • Enable Redux DevTools
 • Register Reducers
 • Export Store
==================================================================
*/


// ==========================================================
// Import Redux Toolkit
// ==========================================================

import { configureStore } from "@reduxjs/toolkit";


// ==========================================================
// Future Reducers
// (Will be added in Phase 3)
// ==========================================================

// import authReducer from "../redux/slices/authSlice";
// import dashboardReducer from "../redux/slices/dashboardSlice";
// import stockReducer from "../redux/slices/stockSlice";
// import portfolioReducer from "../redux/slices/portfolioSlice";
// import watchlistReducer from "../redux/slices/watchlistSlice";
// import marketReducer from "../redux/slices/marketSlice";


// ==========================================================
// Configure Store
// ==========================================================

const appReducer = (state = {}) => state;

const store = configureStore({

    reducer: {
        app: appReducer

        /*
        Future Reducers

        auth: authReducer,

        dashboard: dashboardReducer,

        stock: stockReducer,

        portfolio: portfolioReducer,

        watchlist: watchlistReducer,

        market: marketReducer
        */
    },

    devTools: import.meta.env.DEV

});


// ==========================================================
// Export Store
// ==========================================================

export default store;