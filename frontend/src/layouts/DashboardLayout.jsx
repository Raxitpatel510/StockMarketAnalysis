/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : DashboardLayout.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";

function DashboardLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    // Retrieve username from localStorage
    const userStr = localStorage.getItem("user");
    let username = "User";
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            username = user.username || "User";
        } catch (e) {
            console.error("Failed to parse user from localStorage", e);
        }
    }

    const [balance, setBalance] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [showBellDropdown, setShowBellDropdown] = useState(false);
    
    // Responsive sidebar state
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Sync Dark Mode Appearance
    const checkDarkMode = async () => {
        const token = localStorage.getItem("access_token");
        if (!token) return;
        try {
            const res = await api.get("/auth/settings");
            if (res.data.darkMode) {
                document.body.classList.add("dark-theme");
            } else {
                document.body.classList.remove("dark-theme");
            }
        } catch (e) {
            console.error("Failed to fetch settings for dark mode layout theme", e);
        }
    };

    const fetchBalance = async () => {
        const token = localStorage.getItem("access_token");
        if (!token) return;
        try {
            const res = await api.get("/account/balance");
            setBalance(res.data.balance || 0);
        } catch (e) {
            console.error("Failed to fetch balance in layout", e);
        }
    };

    const fetchNotifications = async () => {
        const token = localStorage.getItem("access_token");
        if (!token) return;
        try {
            const res = await api.get("/notifications/");
            setNotifications(res.data || []);
        } catch (e) {
            console.error("Failed to load notifications in layout header", e);
        }
    };

    useEffect(() => {
        // Auto-close mobile sidebar on navigation path changes
        setIsSidebarOpen(false);

        checkDarkMode();
        fetchBalance();
        fetchNotifications();

        // Fetch notifications every 12 seconds to sync alert states dynamically
        const t = setInterval(() => {
            const currentToken = localStorage.getItem("access_token");
            if (currentToken) {
                fetchNotifications();
            }
        }, 12000);
        return () => clearInterval(t);
    }, [location.pathname]); // refetch states on navigation paths

    const handleLogout = () => {
        localStorage.clear();
        document.body.classList.remove("dark-theme");
        navigate("/login");
    };

    const handleMarkAllRead = async () => {
        try {
            await api.post("/notifications/read-all");
            setNotifications([]);
            toast.success("All notifications marked as read!");
        } catch (e) {
            console.error("Failed to read all notifications", e);
        }
    };

    const handleReadNotification = async (e, notifId) => {
        e.stopPropagation();
        try {
            await api.post(`/notifications/read/${notifId}`);
            setNotifications(notifications.filter((n) => n.id !== notifId));
        } catch (e) {
            console.error("Failed to read notification", e);
        }
    };

    return (
        <div className="dashboard-layout">
            {/* Backdrop overlay for mobile */}
            {isSidebarOpen && (
                <div 
                    className="mobile-backdrop"
                    onClick={() => setIsSidebarOpen(false)}
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        backgroundColor: "rgba(15, 23, 42, 0.4)",
                        backdropFilter: "blur(2px)",
                        zIndex: 9998
                    }}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${isSidebarOpen ? "open" : ""}`}>
                <h2 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    📈 Markets
                </h2>

                <ul style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                    <li>
                        <NavLink to="/dashboard" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            📊 Dashboard
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/portfolio" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            💼 Portfolio
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/stocks" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            📈 Stocks
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/market" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            🌐 Live Market
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/watchlist" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            ⭐ Watchlist
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/prediction" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            🧠 AI Prediction
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/account" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            💳 Wallet & Statement
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/profile" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            👤 Profile
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/settings" style={({ isActive }) => ({ color: isActive ? "#38bdf8" : "white", fontWeight: isActive ? "600" : "normal" })}>
                            ⚙️ Settings
                        </NavLink>
                    </li>
                </ul>
            </aside>

            {/* Main Section */}
            <div className="dashboard-container">
                {/* Navbar */}
                <header className="dashboard-navbar">
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {/* Hamburger Button for Mobile screens */}
                        <button 
                            className="mobile-nav-toggle"
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            style={{
                                background: "none",
                                border: "none",
                                fontSize: "24px",
                                cursor: "pointer",
                                padding: "4px"
                            }}
                        >
                            ☰
                        </button>
                        <h3 className="navbar-logo-text">Stock Market Analysis System</h3>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
                        {/* Quick Add Funds Button */}
                        <button 
                            onClick={() => navigate("/account?deposit=true")}
                            className="quick-deposit-btn"
                            style={{
                                padding: "8px 16px",
                                backgroundColor: "#10b981",
                                color: "white",
                                borderRadius: "8px",
                                border: "none",
                                fontWeight: "600",
                                fontSize: "13px",
                                cursor: "pointer",
                                transition: "0.2s"
                            }}
                        >
                            + Add Funds
                        </button>

                        <span className="navbar-balance-span" style={{ fontSize: "14px", color: "#475569" }}>
                            Balance: <strong style={{ color: "#16a34a", fontSize: "16px" }}>₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                        </span>

                        {/* Notification Bell Panel */}
                        <div style={{ position: "relative" }}>
                            <button 
                                onClick={() => {
                                    setShowBellDropdown(!showBellDropdown);
                                    fetchNotifications();
                                }}
                                style={{
                                    background: "none",
                                    border: "none",
                                    fontSize: "20px",
                                    cursor: "pointer",
                                    position: "relative",
                                    padding: "5px"
                                }}
                            >
                                🔔
                                {notifications.length > 0 && (
                                    <span style={{
                                        position: "absolute",
                                        top: "0",
                                        right: "0",
                                        backgroundColor: "#ef4444",
                                        color: "white",
                                        borderRadius: "50%",
                                        width: "18px",
                                        height: "18px",
                                        fontSize: "10px",
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        fontWeight: "bold"
                                    }}>
                                        {notifications.length}
                                    </span>
                                )}
                            </button>

                            {showBellDropdown && (
                                <div style={{
                                    position: "absolute",
                                    top: "40px",
                                    right: "0",
                                    width: "320px",
                                    backgroundColor: "white",
                                    borderRadius: "12px",
                                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.15)",
                                    border: "1px solid #cbd5e1",
                                    zIndex: 1000,
                                    padding: "12px",
                                    maxHeight: "350px",
                                    overflowY: "auto",
                                    color: "#0f172a"
                                }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                                        <span style={{ fontWeight: "700", fontSize: "14px" }}>Notifications</span>
                                        {notifications.length > 0 && (
                                            <button 
                                                onClick={handleMarkAllRead}
                                                style={{ border: "none", background: "none", color: "#2563eb", fontSize: "12px", cursor: "pointer", textDecoration: "underline" }}
                                            >
                                                Mark all read
                                            </button>
                                        )}
                                    </div>
                                    {notifications.length === 0 ? (
                                        <p style={{ fontSize: "12px", color: "#64748b", textAlign: "center", padding: "10px 0" }}>No unread notifications.</p>
                                    ) : (
                                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                            {notifications.map((notif) => (
                                                <div 
                                                    key={notif.id} 
                                                    style={{
                                                        padding: "8px 10px",
                                                        borderRadius: "6px",
                                                        backgroundColor: "#f8fafc",
                                                        borderLeft: "3px solid #2563eb",
                                                        fontSize: "12px",
                                                        position: "relative",
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        alignItems: "flex-start",
                                                        gap: "10px"
                                                    }}
                                                >
                                                    <span style={{ lineHeight: "1.4", flex: 1, textAlign: "left" }}>{notif.message}</span>
                                                    <button 
                                                        onClick={(e) => handleReadNotification(e, notif.id)}
                                                        style={{ border: "none", background: "none", color: "#94a3b8", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <span className="navbar-welcome-span">Welcome, <strong>{username}</strong></span>

                        <button onClick={handleLogout} style={{
                            padding: "6px 12px",
                            backgroundColor: "#dc2626",
                            color: "white",
                            borderRadius: "6px",
                            fontWeight: "500",
                            fontSize: "13px"
                        }}>
                            Logout
                        </button>
                    </div>
                </header>

                {/* Main Content */}
                <main className="dashboard-content">
                    <Outlet />
                </main>

                {/* Footer */}
                <footer className="dashboard-footer">
                    © 2026 Stock Market Analysis System
                </footer>
            </div>
        </div>
    );
}

export default DashboardLayout;