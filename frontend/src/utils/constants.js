/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : constants.js

 Description:
 -------------
 Global Constants

 Responsibilities
 ----------------
 • Application Constants
 • API Endpoints
 • Route Names
 • Local Storage Keys
 • User Roles
 • Market Status
 • Stock Order Types
==================================================================
*/


// ==========================================================
// Application
// ==========================================================

export const APP_NAME = "Stock Market Analysis System";

export const APP_VERSION = "1.0.0";


// ==========================================================
// API Endpoints
// ==========================================================

export const API_ENDPOINTS = {

    LOGIN: "/auth/login",

    REGISTER: "/auth/register",

    LOGOUT: "/auth/logout",

    PROFILE: "/users/profile",

    DASHBOARD: "/dashboard",

    STOCKS: "/stocks",

    STOCK_DETAILS: "/stocks/details",

    PORTFOLIO: "/portfolio",

    WATCHLIST: "/watchlist",

    MARKET: "/market",

    PREDICTION: "/prediction",

    NEWS: "/news"

};


// ==========================================================
// Application Routes
// ==========================================================

export const ROUTES = {

    HOME: "/",

    LOGIN: "/login",

    REGISTER: "/register",

    DASHBOARD: "/dashboard",

    PROFILE: "/profile",

    STOCKS: "/stocks",

    PORTFOLIO: "/portfolio",

    WATCHLIST: "/watchlist",

    MARKET: "/market",

    PREDICTION: "/prediction",

    SETTINGS: "/settings"

};


// ==========================================================
// Local Storage Keys
// ==========================================================

export const STORAGE_KEYS = {

    ACCESS_TOKEN: "access_token",

    REFRESH_TOKEN: "refresh_token",

    USER: "user",

    THEME: "theme"

};


// ==========================================================
// User Roles
// ==========================================================

export const USER_ROLES = {

    ADMIN: "admin",

    USER: "user"

};


// ==========================================================
// Market Status
// ==========================================================

export const MARKET_STATUS = {

    OPEN: "Open",

    CLOSED: "Closed",

    HOLIDAY: "Holiday"

};


// ==========================================================
// Order Types
// ==========================================================

export const ORDER_TYPE = {

    BUY: "BUY",

    SELL: "SELL"

};


// ==========================================================
// Theme
// ==========================================================

export const THEME = {

    LIGHT: "light",

    DARK: "dark"

};


// ==========================================================
// Pagination
// ==========================================================

export const PAGE_SIZE = 10;

export const MAX_PAGE_SIZE = 100;