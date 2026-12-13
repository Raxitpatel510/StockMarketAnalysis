/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : axios.js

 Description:
 -------------
 Global Axios Configuration

 Responsibilities
 ----------------
 • Create Axios Instance
 • Configure Base URL
 • Configure Timeout
 • Configure Default Headers
 • Add Request Interceptor
 • Add Response Interceptor
==================================================================
*/


// ==========================================================
// Import Libraries
// ==========================================================

import axios from "axios";
import config from "../config/config";


// ==========================================================
// Create Axios Instance
// ==========================================================

const api = axios.create({

    baseURL: config.API_URL,

    timeout: config.API_TIMEOUT,

    headers:{

        "Content-Type":"application/json",

        Accept:"application/json"

    }

});


// ==========================================================
// Request Interceptor
// ==========================================================

api.interceptors.request.use(

    (request)=>{

        // Get JWT Token from Local Storage

        const token = localStorage.getItem("access_token");

        if(token){

            request.headers.Authorization = `Bearer ${token}`;

        }

        return request;

    },

    (error)=>{

        return Promise.reject(error);

    }

);


// ==========================================================
// Response Interceptor
// ==========================================================

api.interceptors.response.use(

    (response)=>{

        return response;

    },

    (error)=>{

        if(error.response){

            switch(error.response.status){

                case 401:

                    console.log("Unauthorized");
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("user");
                    if (!window.location.pathname.includes("/login") && !window.location.pathname.includes("/register")) {
                        window.location.href = "/login";
                    }
                    break;

                case 403:

                    console.log("Forbidden");

                    break;

                case 404:

                    console.log("Resource Not Found");

                    break;

                case 500:

                    console.log("Internal Server Error");

                    break;

                default:

                    console.log("API Error");

            }

        }

        return Promise.reject(error);

    }

);


// ==========================================================
// Export Axios Instance
// ==========================================================

export default api;