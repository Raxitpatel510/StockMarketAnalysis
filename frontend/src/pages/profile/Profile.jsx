/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Profile.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import api from "../../api/axios";
import { toast } from "react-toastify";

function Profile() {
    const [user, setUser] = useState({
        id: 0,
        username: "User",
        email: "user@stockmarket.com",
        phone_number: "N/A",
        role: "user"
    });
    const [summary, setSummary] = useState({
        total_investment: 0,
        current_value: 0,
        total_profit_loss: 0
    });
    const [loading, setLoading] = useState(true);

    // Editing State
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({
        username: "",
        email: "",
        phone_number: ""
    });
    const [actionLoading, setActionLoading] = useState(false);

    const fetchProfileData = async () => {
        try {
            setLoading(true);
            
            // Sync settings to load phone number and details fresh from DB
            const settingsRes = await api.get("/auth/settings");
            const dbUser = settingsRes.data;
            
            setUser(dbUser);
            setEditData({
                username: dbUser.username || "",
                email: dbUser.email || "",
                phone_number: dbUser.phone_number || ""
            });

            // Update localStorage
            localStorage.setItem("user", JSON.stringify(dbUser));

            const summaryRes = await api.get("/dashboard/summary");
            if (summaryRes.data) {
                setSummary(summaryRes.data);
            }
        } catch (error) {
            console.error("Failed to load profile details", error);
            toast.error("Failed to load account profile statistics.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfileData();
    }, []);

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditData({ ...editData, [name]: value });
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        if (!editData.username || !editData.email || !editData.phone_number) {
            toast.error("All details must be filled in.");
            return;
        }

        try {
            setActionLoading(true);
            const res = await api.put(`/auth/users/${user.id}`, editData);
            setUser(res.data);
            localStorage.setItem("user", JSON.stringify(res.data));
            toast.success("Profile details updated successfully!");
            setIsEditing(false);
            fetchProfileData();
        } catch (error) {
            console.error("Profile Edit Error:", error);
            toast.error(error.response?.data?.detail || "Failed to update profile details.");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Loading Profile...</h2>
            </div>
        );
    }

    const pnlColor = summary.total_profit_loss >= 0 ? "#16a34a" : "#dc2626";
    const pnlSign = summary.total_profit_loss >= 0 ? "+" : "";

    return (
        <div className="profile-page">
            {/* Page Header */}
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h1>My Profile</h1>
                    <p>Manage your account details and view portfolio returns.</p>
                </div>
                {!isEditing && (
                    <button 
                        onClick={() => setIsEditing(true)}
                        style={{
                            padding: "10px 18px",
                            backgroundColor: "#2563eb",
                            color: "white",
                            borderRadius: "8px",
                            fontWeight: "600",
                            fontSize: "14px",
                            border: "none",
                            cursor: "pointer"
                        }}
                    >
                        ✏️ Edit Account Details
                    </button>
                )}
            </div>

            {/* Profile Info Summary Header */}
            <div className="dashboard-box profile-header" style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "25px" }}>
                <div className="profile-avatar" style={{
                    width: "70px",
                    height: "70px",
                    borderRadius: "50%",
                    backgroundColor: "#2563eb",
                    color: "white",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontSize: "28px",
                    fontWeight: "700",
                    textTransform: "uppercase"
                }}>
                    {user.username.charAt(0)}
                </div>
                <div>
                    <h2 style={{ margin: 0 }}>{user.username}</h2>
                    <p style={{ color: "#64748b", fontSize: "14px", marginTop: "4px" }}>{user.email} | {user.phone_number}</p>
                </div>
            </div>

            {/* Statistics */}
            <div className="dashboard-cards" style={{ marginBottom: "25px" }}>
                <div className="dashboard-card">
                    <h3>Total Active Investment</h3>
                    <h2>₹ {summary.total_investment.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Current Portfolio Value</h3>
                    <h2>₹ {summary.current_value.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Total Profit / Loss</h3>
                    <h2 style={{ color: pnlColor }}>
                        ₹ {pnlSign}{summary.total_profit_loss.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </h2>
                </div>
            </div>

            {/* Profile Info Form / Details View */}
            <div className="dashboard-box" style={{ marginBottom: "25px" }}>
                <h2>Account Information</h2>
                
                {isEditing ? (
                    <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "18px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                            <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", textAlign: "left" }}>Username</label>
                            <input 
                                type="text"
                                name="username"
                                value={editData.username}
                                onChange={handleEditChange}
                                style={{ padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px" }}
                                required
                            />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                            <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", textAlign: "left" }}>Email Address</label>
                            <input 
                                type="email"
                                name="email"
                                value={editData.email}
                                onChange={handleEditChange}
                                style={{ padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px" }}
                                required
                            />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                            <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", textAlign: "left" }}>Phone Number</label>
                            <input 
                                type="text"
                                name="phone_number"
                                value={editData.phone_number}
                                onChange={handleEditChange}
                                style={{ padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "14px" }}
                                required
                            />
                        </div>
                        
                        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "10px" }}>
                            <button 
                                type="button" 
                                onClick={() => setIsEditing(false)}
                                style={{ padding: "10px 18px", backgroundColor: "#64748b", color: "white", borderRadius: "8px", border: "none", cursor: "pointer" }}
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={actionLoading}
                                style={{ padding: "10px 18px", backgroundColor: "#10b981", color: "white", borderRadius: "8px", border: "none", cursor: "pointer" }}
                            >
                                {actionLoading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <table className="profile-table" style={{ width: "100%", borderCollapse: "collapse", marginTop: "15px" }}>
                        <tbody>
                            <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                                <td style={{ padding: "12px 0", fontWeight: "600", textAlign: "left" }}>Username</td>
                                <td style={{ padding: "12px 0", textAlign: "right" }}>{user.username}</td>
                            </tr>
                            <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                                <td style={{ padding: "12px 0", fontWeight: "600", textAlign: "left" }}>Email Address</td>
                                <td style={{ padding: "12px 0", textAlign: "right" }}>{user.email}</td>
                            </tr>
                            <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                                <td style={{ padding: "12px 0", fontWeight: "600", textAlign: "left" }}>Phone Number</td>
                                <td style={{ padding: "12px 0", textAlign: "right" }}>{user.phone_number}</td>
                            </tr>
                            <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                                <td style={{ padding: "12px 0", fontWeight: "600", textAlign: "left" }}>Account Role</td>
                                <td style={{ padding: "12px 0", textAlign: "right", textTransform: "capitalize" }}>
                                    {user.role}
                                </td>
                            </tr>
                            <tr>
                                <td style={{ padding: "12px 0", fontWeight: "600", textAlign: "left" }}>Country</td>
                                <td style={{ padding: "12px 0", textAlign: "right" }}>India</td>
                            </tr>
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default Profile;