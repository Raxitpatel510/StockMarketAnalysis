/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Login.jsx
==================================================================
*/

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { API_ENDPOINTS } from "../../utils/constants";
import { toast } from "react-toastify";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username_or_email_or_phone: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!formData.username_or_email_or_phone || !formData.password) {
            toast.error("Please fill in all fields.");
            return;
        }

        try {
            setLoading(true);
            const response = await api.post(
                API_ENDPOINTS.LOGIN,
                formData
            );

            localStorage.setItem(
                "access_token",
                response.data.access_token || "dummy_token"
            );

            if (response.data.user) {
                localStorage.setItem("user", JSON.stringify(response.data.user));
            }

            toast.success("Login Successful!");
            navigate("/dashboard");
        } catch (error) {
            console.error("Login error", error);
            let errMsg = "Invalid credentials. Please try again.";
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
            <h2 style={{ marginBottom: "8px", fontSize: "24px", color: "#0f172a" }}>Login</h2>
            <p style={{ color: "#64748b", marginBottom: "24px", fontSize: "14px" }}>
                Welcome back! Enter details to access your account.
            </p>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569" }}>
                        Username, Email, or Phone Number
                    </label>
                    <input
                        type="text"
                        name="username_or_email_or_phone"
                        placeholder="Enter username, email, or phone number"
                        value={formData.username_or_email_or_phone}
                        onChange={handleChange}
                        style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            fontSize: "14px",
                            outline: "none"
                        }}
                        required
                    />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569" }}>
                        Password
                    </label>
                    <div style={{ position: "relative" }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Enter password"
                            value={formData.password}
                            onChange={handleChange}
                            style={{
                                width: "100%",
                                padding: "10px 40px 10px 14px",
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
                                right: "12px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "16px",
                                padding: "4px",
                                color: "#64748b"
                            }}
                        >
                            {showPassword ? "👁️" : "👁️‍🗨️"}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: "12px",
                        backgroundColor: "#2563eb",
                        color: "white",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "600",
                        border: "none",
                        cursor: "pointer",
                        marginTop: "8px",
                        transition: "0.2s"
                    }}
                >
                    {loading ? "Authenticating..." : "Login to Wallet"}
                </button>
            </form>

            <div style={{ marginTop: "20px", textAlign: "center", fontSize: "13px" }}>
                <span style={{ color: "#64748b" }}>Don't have an account? </span>
                <Link to="/register" style={{ color: "#2563eb", fontWeight: "600" }}>
                    Register Here
                </Link>
            </div>
        </div>
    );
}

export default Login;