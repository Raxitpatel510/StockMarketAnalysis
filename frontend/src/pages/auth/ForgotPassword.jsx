/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : ForgotPassword.jsx

 Description:
 -------------
 Forgot Password Page

 Responsibilities
 ----------------
 • Verify Email
 • Send Password Reset Request
 • Display Success/Error Messages
==================================================================
*/


// ==========================================================
// React
// ==========================================================

import { useState } from "react";


// ==========================================================
// React Router
// ==========================================================

import { Link } from "react-router-dom";


// ==========================================================
// Axios
// ==========================================================

import api from "../../api/axios";


// ==========================================================
// Toast
// ==========================================================

import { toast } from "react-toastify";


// ==========================================================
// Forgot Password Component
// ==========================================================

function ForgotPassword() {

    const [email, setEmail] = useState("");

    const [loading, setLoading] = useState(false);


    // ======================================================
    // Handle Submit
    // ======================================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!email) {

            toast.error("Please enter your email.");

            return;

        }

        try {

            setLoading(true);

            await api.post(

                "/auth/forgot-password",

                {

                    email: email

                }

            );

            toast.success(

                "Password reset link sent successfully."

            );

        }

        catch (error) {

            toast.error(

                error.response?.data?.detail ||

                "Unable to process request."

            );

        }

        finally {

            setLoading(false);

        }

    };


    // ======================================================
    // UI
    // ======================================================

    return (

        <>

            <h2>

                Forgot Password

            </h2>

            <p>

                Enter your registered email address.

            </p>


            <form onSubmit={handleSubmit}>


                <input

                    type="email"

                    placeholder="Enter Email"

                    value={email}

                    onChange={(event)=>
                        setEmail(event.target.value)
                    }

                />


                <button

                    type="submit"

                    disabled={loading}

                >

                    {

                        loading

                        ?

                        "Sending..."

                        :

                        "Send Reset Link"

                    }

                </button>

            </form>


            <br />


            <Link to="/login">

                Back to Login

            </Link>

        </>

    );

}


// ==========================================================
// Export
// ==========================================================

export default ForgotPassword;