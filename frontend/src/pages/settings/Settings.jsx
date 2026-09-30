/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Settings.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import api from "../../api/axios";
import { toast } from "react-toastify";

function Settings() {
    const [settings, setSettings] = useState({
        darkMode: false,
        emailNotifications: true,
        smsNotifications: false,
        twoFactor: false
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setLoading(true);
                const response = await api.get("/auth/settings");
                setSettings({
                    darkMode: response.data.darkMode || false,
                    emailNotifications: response.data.emailNotifications ?? true,
                    smsNotifications: response.data.smsNotifications || false,
                    twoFactor: response.data.twoFactor || false
                });
            } catch (error) {
                console.error("Failed to load settings", error);
                toast.error("Failed to load configuration preferences.");
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleToggle = async (field) => {
        const updated = {
            ...settings,
            [field]: !settings[field]
        };
        
        // Optimistic state update
        setSettings(updated);

        try {
            await api.put("/auth/settings", updated);
            toast.success("Preference updated successfully!");
        } catch (error) {
            console.error("Settings Update Error", error);
            toast.error("Failed to save preference to server.");
            // Revert
            setSettings(settings);
        }
    };

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Loading Preferences...</h2>
            </div>
        );
    }

    return (
        <div className="settings-page">
            <div className="page-header">
                <h1>Settings</h1>
                <p>Customize your application preferences and sync them with your account.</p>
            </div>

            {/* Appearance */}
            <div className="dashboard-box" style={{ marginBottom: "20px" }}>
                <h2>Appearance</h2>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 0", borderBottom: "1px solid #f1f5f9" }}>
                    <span>Enable Dark Theme / Dark Mode</span>
                    <input
                        type="checkbox"
                        checked={settings.darkMode}
                        onChange={() => handleToggle("darkMode")}
                        style={{ width: "20px", height: "20px", cursor: "pointer" }}
                    />
                </div>
            </div>

            {/* Notifications */}
            <div className="dashboard-box" style={{ marginBottom: "20px" }}>
                <h2>Notification Preferences</h2>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 0", borderBottom: "1px solid #f1f5f9" }}>
                    <span>Receive Email Notifications for Trades & Predictions</span>
                    <input
                        type="checkbox"
                        checked={settings.emailNotifications}
                        onChange={() => handleToggle("emailNotifications")}
                        style={{ width: "20px", height: "20px", cursor: "pointer" }}
                    />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 0" }}>
                    <span>Receive SMS Alerts for Margin Calls & Account Updates</span>
                    <input
                        type="checkbox"
                        checked={settings.smsNotifications}
                        onChange={() => handleToggle("smsNotifications")}
                        style={{ width: "20px", height: "20px", cursor: "pointer" }}
                    />
                </div>
            </div>

            {/* Security */}
            <div className="dashboard-box">
                <h2>Security Preferences</h2>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 0" }}>
                    <span>Enable Multi-Factor / Two-Factor Authentication</span>
                    <input
                        type="checkbox"
                        checked={settings.twoFactor}
                        onChange={() => handleToggle("twoFactor")}
                        style={{ width: "20px", height: "20px", cursor: "pointer" }}
                    />
                </div>
            </div>
        </div>
    );
}

export default Settings;