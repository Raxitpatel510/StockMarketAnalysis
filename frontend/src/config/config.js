/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : config.js

 Description:
 -------------
 Central configuration file for the application.

 Responsibilities
 ----------------
 • Read environment variables
 • Store application constants
 • Export configuration object
==================================================================
*/


// ==========================================================
// Application Configuration
// ==========================================================

const config = {

    /*
    ==========================================================
    Application Information
    ==========================================================
    */

    APP_NAME:
        import.meta.env.VITE_APP_NAME || "Stock Market Analysis",

    APP_VERSION:
        import.meta.env.VITE_APP_VERSION || "1.0.0",

    ENVIRONMENT:
        import.meta.env.MODE,


    /*
    ==========================================================
    Backend API
    ==========================================================
    */

    API_URL:
        import.meta.env.VITE_API_URL ||
        "http://127.0.0.1:8000",


    /*
    ==========================================================
    Request Timeout
    ==========================================================
    */

    API_TIMEOUT:
        Number(import.meta.env.VITE_TIMEOUT) || 10000,


    /*
    ==========================================================
    Default Pagination
    ==========================================================
    */

    PAGE_SIZE:10,


    /*
    ==========================================================
    Currency
    ==========================================================
    */

    DEFAULT_CURRENCY:"INR",


    /*
    ==========================================================
    Date Format
    ==========================================================
    */

    DATE_FORMAT:"DD/MM/YYYY"

};


// ==========================================================
// Export Configuration
// ==========================================================

export default config;