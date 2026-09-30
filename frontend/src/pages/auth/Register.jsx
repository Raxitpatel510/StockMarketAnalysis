/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Register.jsx
==================================================================
*/

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { API_ENDPOINTS } from "../../utils/constants";
import { toast } from "react-toastify";

function Register() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        phone_number: "",
        password: "",
        confirm_password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !formData.username ||
            !formData.email ||
            !formData.phone_number ||
            !formData.password ||
            !formData.confirm_password
        ) {
            toast.error("Please fill in all fields.");
            return;
        }

        if (formData.password !== formData.confirm_password) {
            toast.error("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);
            await api.post(
                API_ENDPOINTS.REGISTER,
                {
                    username: formData.username,
                    email: formData.email,
                    phone_number: formData.phone_number,
                    password: formData.password
                }
            );

            toast.success("Registration Successful! Please Login.");
            navigate("/login");
        } catch (error) {
            console.error("Registration error", error);
            let errMsg = "Registration Failed. Try again.";
            if (error.response?.data?.detail) {
                if (Array.isArray(error.response.data.detail)) {
                    const err = error.response.data.detail[0];
                    const field = err.loc ? err.loc[err.loc.length - 1] : "Field";
                    errMsg = `${field}: ${err.msg}`;
                } else if (typeof error.response.data.detail === "string") {
                    errMsg = error.response.data.detail;
                }
            }
            toast.error(errMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ width: "100%" }}>
            <h2 style={{ marginBottom: "8px", fontSize: "24px", color: "#0f172a" }}>Register</h2>
            <p style={{ color: "#64748b", marginBottom: "20px", fontSize: "14px" }}>
                Create a wallet account and start analyzing markets.
            </p>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                    <label style={{ fontSize: "12px", fontWeight: "600", color: "#475569" }}>Username</label>
                    <input
                        type="text"
                        name="username"
                        placeholder="Enter username"
                        value={formData.username}
                        onChange={handleChange}
                        style={{
                            width: "100%",
                            padding: "8px 12px",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            fontSize: "14px",
                            outline: "none"
                        }}
                        required
                    />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                    <label style={{ fontSize: "12px", fontWeight: "600", color: "#475569" }}>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="e.g. name@domain.com"
                        value={formData.email}
                        onChange={handleChange}
                        style={{
                            width: "100%",
                            padding: "8px 12px",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            fontSize: "14px",
                            outline: "none"
                        }}
                        required
                    />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                    <label style={{ fontSize: "12px", fontWeight: "600", color: "#475569" }}>Phone Number</label>
                    <input
                        type="text"
                        name="phone_number"
                        placeholder="Enter phone number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        style={{
                            width: "100%",
                            padding: "8px 12px",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            fontSize: "14px",
                            outline: "none"
                        }}
                        required
                    />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                    <label style={{ fontSize: "12px", fontWeight: "600", color: "#475569" }}>Password</label>
                    <div style={{ position: "relative" }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Enter password (min 8 chars)"
                            value={formData.password}
                            onChange={handleChange}
                            style={{
                                width: "100%",
                                padding: "8px 36px 8px 12px",
                                borderRadius: "8px",
                                border: "1px solid #cbd5e1",
                                fontSize: "14px",
                                outline: "none"
                            }}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: "absolute",
                                right: "10px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "15px",
                                padding: "4px",
                                color: "#64748b"
                            }}
                        >
                            {showPassword ? "👁️" : "👁️‍🗨️"}
                        </button>
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                    <label style={{ fontSize: "12px", fontWeight: "600", color: "#475569" }}>Confirm Password</label>
                    <div style={{ position: "relative" }}>
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirm_password"
                            placeholder="Re-enter password"
                            value={formData.confirm_password}
                            onChange={handleChange}
                            style={{
                                width: "100%",
                                padding: "8px 36px 8px 12px",
                                borderRadius: "8px",
                                border: "1px solid #cbd5e1",
                                fontSize: "14px",
                                outline: "none"
                            }}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            style={{
                                position: "absolute",
                                right: "10px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "15px",
                                padding: "4px",
                                color: "#64748b"
                            }}
                        >
                            {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: "10px",
                        backgroundColor: "#2563eb",
                        color: "white",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "600",
                        border: "none",
                        cursor: "pointer",
                        marginTop: "6px",
                        transition: "0.2s"
                    }}
                >
                    {loading ? "Registering..." : "Create Account"}
                </button>
            </form>

            <div style={{ marginTop: "16px", textAlign: "center", fontSize: "13px" }}>
                <span style={{ color: "#64748b" }}>Already have an account? </span>
                <Link to="/login" style={{ color: "#2563eb", fontWeight: "600" }}>
                    Login Here
                </Link>
            </div>
        </div>
    );
}

export default Register;