/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : RazorpayModal.jsx
==================================================================
*/

import { useState } from "react";
import { toast } from "react-toastify";

function RazorpayModal({ isOpen, onClose, amount, onSuccess }) {
    const [activeTab, setActiveTab] = useState("upi"); // "upi", "card", "netbanking"
    const [step, setStep] = useState("input"); // "input", "processing", "otp", "success"
    const [otpCode, setOtpCode] = useState("");
    const [upiPin, setUpiPin] = useState("");
    const [cardDetails, setCardDetails] = useState({ number: "", name: "", expiry: "", cvv: "" });
    const [selectedBank, setSelectedBank] = useState("");
    const [bankCredentials, setBankCredentials] = useState({ username: "", password: "" });

    if (!isOpen) return null;

    const handleBackToInput = () => {
        setStep("input");
        setOtpCode("");
        setUpiPin("");
    };

    const runSuccessSequence = () => {
        setStep("success");
        setTimeout(() => {
            onSuccess();
            onClose();
            setStep("input");
            setSelectedBank("");
            setCardDetails({ number: "", name: "", expiry: "", cvv: "" });
            setBankCredentials({ username: "", password: "" });
        }, 2200);
    };

    // UPI Process Flow
    const handleUpiPay = (providerName) => {
        setStep("processing");
        setTimeout(() => {
            // Ask for UPI PIN
            setStep("upi-pin");
        }, 1500);
    };

    const handleUpiPinSubmit = (e) => {
        e.preventDefault();
        if (upiPin.length < 4) {
            toast.error("Please enter a valid 4-to-6 digit UPI PIN.");
            return;
        }
        setStep("processing");
        setTimeout(() => {
            runSuccessSequence();
        }, 1500);
    };

    // Card Process Flow
    const handleCardPay = (e) => {
        e.preventDefault();
        if (cardDetails.number.length < 12 || !cardDetails.cvv || !cardDetails.expiry) {
            toast.error("Please fill in card details.");
            return;
        }
        setStep("processing");
        setTimeout(() => {
            setStep("otp");
        }, 1800);
    };

    // Netbanking Process Flow
    const handleBankSelect = (bank) => {
        setSelectedBank(bank);
    };

    const handleBankLogin = (e) => {
        e.preventDefault();
        if (!bankCredentials.username || !bankCredentials.password) {
            toast.error("Username and Password are required.");
            return;
        }
        setStep("processing");
        setTimeout(() => {
            setStep("otp");
        }, 1800);
    };

    // OTP Verification
    const handleOtpSubmit = (e) => {
        e.preventDefault();
        if (otpCode.length < 4) {
            toast.error("Please enter a valid OTP code.");
            return;
        }
        setStep("processing");
        setTimeout(() => {
            runSuccessSequence();
        }, 1500);
    };

    return (
        <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(4px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999
        }}>
            <div style={{
                width: "650px",
                height: "440px",
                backgroundColor: "white",
                borderRadius: "16px",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
                display: "flex",
                overflow: "hidden",
                fontFamily: "'Inter', sans-serif",
                position: "relative"
            }}>
                {/* Close Button */}
                {step !== "processing" && step !== "success" && (
                    <button 
                        onClick={onClose}
                        style={{
                            position: "absolute",
                            top: "16px",
                            right: "16px",
                            background: "#f1f5f9",
                            border: "none",
                            borderRadius: "50%",
                            width: "32px",
                            height: "32px",
                            cursor: "pointer",
                            fontWeight: "bold",
                            fontSize: "14px",
                            color: "#64748b",
                            zIndex: 10
                        }}
                    >
                        ✕
                    </button>
                )}

                {/* Left Panel: Razorpay Brand Header */}
                <div style={{
                    width: "220px",
                    backgroundColor: "#1c2c54",
                    color: "white",
                    padding: "30px 24px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between"
                }}>
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                            <span style={{ fontSize: "20px" }}>💳</span>
                            <span style={{ fontWeight: "700", fontSize: "18px", letterSpacing: "-0.5px" }}>Razorpay</span>
                        </div>
                        <p style={{ color: "#94a3b8", fontSize: "11px", textTransform: "uppercase", fontWeight: "600" }}>Secured Gateway</p>
                    </div>

                    <div>
                        <p style={{ color: "#94a3b8", fontSize: "12px" }}>Amount to Pay</p>
                        <h2 style={{ fontSize: "28px", fontWeight: "700", margin: "4px 0 0 0", color: "#60a5fa" }}>
                            ₹ {amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </h2>
                    </div>

                    <div style={{ fontSize: "10px", color: "#64748b" }}>
                        🔒 256-bit SSL Encryption
                    </div>
                </div>

                {/* Right Panel: Active Payment Mode Content */}
                <div style={{
                    flex: 1,
                    backgroundColor: "#f8fafc",
                    display: "flex",
                    flexDirection: "column"
                }}>
                    {/* Header Tabs */}
                    {step === "input" && (
                        <div style={{
                            display: "flex",
                            borderBottom: "1px solid #e2e8f0",
                            backgroundColor: "#f1f5f9"
                        }}>
                            <button 
                                onClick={() => setActiveTab("upi")}
                                style={{
                                    flex: 1,
                                    padding: "16px 8px",
                                    border: "none",
                                    background: activeTab === "upi" ? "white" : "transparent",
                                    fontWeight: activeTab === "upi" ? "600" : "500",
                                    color: activeTab === "upi" ? "#1e3a8a" : "#64748b",
                                    cursor: "pointer",
                                    borderBottom: activeTab === "upi" ? "2px solid #2563eb" : "none"
                                }}
                            >
                                ⚡ UPI / GPay
                            </button>
                            <button 
                                onClick={() => setActiveTab("card")}
                                style={{
                                    flex: 1,
                                    padding: "16px 8px",
                                    border: "none",
                                    background: activeTab === "card" ? "white" : "transparent",
                                    fontWeight: activeTab === "card" ? "600" : "500",
                                    color: activeTab === "card" ? "#1e3a8a" : "#64748b",
                                    cursor: "pointer",
                                    borderBottom: activeTab === "card" ? "2px solid #2563eb" : "none"
                                }}
                            >
                                💳 Cards
                            </button>
                            <button 
                                onClick={() => setActiveTab("netbanking")}
                                style={{
                                    flex: 1,
                                    padding: "16px 8px",
                                    border: "none",
                                    background: activeTab === "netbanking" ? "white" : "transparent",
                                    fontWeight: activeTab === "netbanking" ? "600" : "500",
                                    color: activeTab === "netbanking" ? "#1e3a8a" : "#64748b",
                                    cursor: "pointer",
                                    borderBottom: activeTab === "netbanking" ? "2px solid #2563eb" : "none"
                                }}
                            >
                                🏦 Netbanking
                            </button>
                        </div>
                    )}

                    {/* Content Body */}
                    <div style={{ flex: 1, padding: "24px", overflowY: "auto", display: "flex", flexDirection: "column" }}>
                        {step === "input" && (
                            <>
                                {/* UPI Tab Content */}
                                {activeTab === "upi" && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "16px", height: "100%", justifyContent: "center" }}>
                                        <p style={{ fontSize: "13px", color: "#475569", textAlign: "center", fontWeight: "500" }}>
                                            Select UPI Provider or Scan to Pay
                                        </p>
                                        <div style={{ display: "flex", gap: "12px" }}>
                                            <button 
                                                onClick={() => handleUpiPay("Google Pay")}
                                                style={{
                                                    flex: 1,
                                                    padding: "12px",
                                                    borderRadius: "8px",
                                                    border: "1px solid #cbd5e1",
                                                    backgroundColor: "white",
                                                    fontWeight: "600",
                                                    color: "#3c4043",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    gap: "6px"
                                                }}
                                            >
                                                🟢 Google Pay
                                            </button>
                                            <button 
                                                onClick={() => handleUpiPay("PhonePe")}
                                                style={{
                                                    flex: 1,
                                                    padding: "12px",
                                                    borderRadius: "8px",
                                                    border: "1px solid #cbd5e1",
                                                    backgroundColor: "white",
                                                    fontWeight: "600",
                                                    color: "#5f259f",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    gap: "6px"
                                                }}
                                            >
                                                🟣 PhonePe
                                            </button>
                                        </div>

                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", margin: "10px 0" }}>
                                            <div style={{ flex: 1, height: "1px", backgroundColor: "#cbd5e1" }}></div>
                                            <span style={{ padding: "0 10px", fontSize: "12px", color: "#64748b" }}>OR SCAN QR</span>
                                            <div style={{ flex: 1, height: "1px", backgroundColor: "#cbd5e1" }}></div>
                                        </div>

                                        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "15px" }}>
                                            <div style={{ width: "90px", height: "90px", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "6px", display: "flex", justifyContent: "center", alignItems: "center", background: "white" }}>
                                                {/* Simulated QR Code */}
                                                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "2px", width: "100%", height: "100%" }}>
                                                    {Array.from({ length: 25 }).map((_, i) => (
                                                        <div key={i} style={{ backgroundColor: (i % 3 === 0 || i % 4 === 1) ? "#0f172a" : "transparent" }}></div>
                                                    ))}
                                                </div>
                                            </div>
                                            <div style={{ fontSize: "12px", color: "#475569" }}>
                                                <p style={{ fontWeight: "700" }}>Scan & Pay via UPI App</p>
                                                <p style={{ color: "#64748b", marginTop: "2px" }}>QR automatically expires in 3:00m</p>
                                                <button 
                                                    onClick={() => runSuccessSequence()} 
                                                    style={{ border: "none", background: "none", color: "#2563eb", cursor: "pointer", fontWeight: "600", padding: "0", marginTop: "6px", textDecoration: "underline" }}
                                                >
                                                    Simulate QR Scan Success
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Credit/Debit Card Content */}
                                {activeTab === "card" && (
                                    <form onSubmit={handleCardPay} style={{ display: "flex", flexDirection: "column", gap: "12px", height: "100%", justifyContent: "center" }}>
                                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                            <label style={{ fontSize: "11px", fontWeight: "600", color: "#475569" }}>CARD NUMBER</label>
                                            <input 
                                                type="text" 
                                                placeholder="4111 2222 3333 4444"
                                                value={cardDetails.number}
                                                onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                                                style={{ padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", outline: "none" }}
                                                required
                                            />
                                        </div>
                                        <div style={{ display: "flex", gap: "10px" }}>
                                            <div style={{ flex: 2, display: "flex", flexDirection: "column", gap: "4px" }}>
                                                <label style={{ fontSize: "11px", fontWeight: "600", color: "#475569" }}>EXPIRY</label>
                                                <input 
                                                    type="text" 
                                                    placeholder="MM/YY"
                                                    value={cardDetails.expiry}
                                                    onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                                                    style={{ padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", outline: "none" }}
                                                    required
                                                />
                                            </div>
                                            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
                                                <label style={{ fontSize: "11px", fontWeight: "600", color: "#475569" }}>CVV</label>
                                                <input 
                                                    type="password" 
                                                    placeholder="123"
                                                    maxLength="3"
                                                    value={cardDetails.cvv}
                                                    onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                                                    style={{ padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", outline: "none" }}
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <button 
                                            type="submit"
                                            style={{
                                                padding: "12px",
                                                borderRadius: "8px",
                                                backgroundColor: "#2563eb",
                                                color: "white",
                                                border: "none",
                                                fontWeight: "600",
                                                marginTop: "10px",
                                                cursor: "pointer"
                                            }}
                                        >
                                            Pay ₹ {amount.toLocaleString("en-IN")} Securely
                                        </button>
                                    </form>
                                )}

                                {/* Netbanking Tab Content */}
                                {activeTab === "netbanking" && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "12px", height: "100%", justifyContent: "center" }}>
                                        {!selectedBank ? (
                                            <>
                                                <p style={{ fontSize: "13px", color: "#475569", textAlign: "center", fontWeight: "500", marginBottom: "8px" }}>
                                                    Select your Netbanking Provider
                                                </p>
                                                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px" }}>
                                                    {["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra"].map((bank) => (
                                                        <button 
                                                            key={bank}
                                                            onClick={() => handleBankSelect(bank)}
                                                            style={{
                                                                padding: "10px",
                                                                borderRadius: "6px",
                                                                border: "1px solid #cbd5e1",
                                                                backgroundColor: "white",
                                                                fontWeight: "600",
                                                                color: "#334155",
                                                                cursor: "pointer"
                                                            }}
                                                        >
                                                            🏦 {bank}
                                                        </button>
                                                    ))}
                                                </div>
                                            </>
                                        ) : (
                                            <form onSubmit={handleBankLogin} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                    <span style={{ fontSize: "13px", fontWeight: "600" }}>🏦 {selectedBank} Netbanking</span>
                                                    <button type="button" onClick={() => setSelectedBank("")} style={{ border: "none", background: "none", color: "#2563eb", cursor: "pointer", fontSize: "12px", textDecoration: "underline" }}>Change Bank</button>
                                                </div>
                                                <div>
                                                    <input 
                                                        type="text" 
                                                        placeholder="Corporate or Retail UserID"
                                                        value={bankCredentials.username}
                                                        onChange={(e) => setBankCredentials({ ...bankCredentials, username: e.target.value })}
                                                        style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", outline: "none" }}
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <input 
                                                        type="password" 
                                                        placeholder="Internet Banking Password"
                                                        value={bankCredentials.password}
                                                        onChange={(e) => setBankCredentials({ ...bankCredentials, password: e.target.value })}
                                                        style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", outline: "none" }}
                                                        required
                                                    />
                                                </div>
                                                <button 
                                                    type="submit"
                                                    style={{
                                                        padding: "12px",
                                                        borderRadius: "8px",
                                                        backgroundColor: "#2563eb",
                                                        color: "white",
                                                        border: "none",
                                                        fontWeight: "600",
                                                        cursor: "pointer"
                                                    }}
                                                >
                                                    Login & Pay
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                )}
                            </>
                        )}

                        {/* Processing Spinner Panel */}
                        {step === "processing" && (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "16px" }}>
                                <div style={{
                                    border: "4px solid #cbd5e1",
                                    borderTop: "4px solid #2563eb",
                                    borderRadius: "50%",
                                    width: "48px",
                                    height: "48px",
                                    animation: "spin 1s linear infinite"
                                }}></div>
                                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                                <p style={{ fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>
                                    Processing Payment securely...
                                </p>
                                <p style={{ fontSize: "12px", color: "#64748b" }}>Do not refresh or close the page.</p>
                            </div>
                        )}

                        {/* Mock UPI PIN Screen */}
                        {step === "upi-pin" && (
                            <form onSubmit={handleUpiPinSubmit} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "15px" }}>
                                <p style={{ fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>ENTER UPI PIN</p>
                                <p style={{ fontSize: "12px", color: "#64748b", textAlign: "center" }}>Enter your secure UPI code to approve payment to Stock Market Wallet</p>
                                <input 
                                    type="password" 
                                    maxLength="6"
                                    placeholder="••••"
                                    value={upiPin}
                                    onChange={(e) => setUpiPin(e.target.value)}
                                    style={{
                                        padding: "10px",
                                        borderRadius: "8px",
                                        border: "2px solid #2563eb",
                                        width: "150px",
                                        textAlign: "center",
                                        fontSize: "24px",
                                        letterSpacing: "8px",
                                        outline: "none"
                                    }}
                                    required
                                    autoFocus
                                />
                                <div style={{ display: "flex", gap: "10px", width: "100%", maxWidth: "200px" }}>
                                    <button type="button" onClick={handleBackToInput} style={{ flex: 1, padding: "8px", background: "#f1f5f9", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
                                    <button type="submit" style={{ flex: 1, padding: "8px", background: "#2563eb", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" }}>Submit</button>
                                </div>
                            </form>
                        )}

                        {/* Mock OTP Panel */}
                        {step === "otp" && (
                            <form onSubmit={handleOtpSubmit} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "15px" }}>
                                <p style={{ fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>ENTER OTP SECURITY CODE</p>
                                <p style={{ fontSize: "12px", color: "#64748b", textAlign: "center" }}>Simulated 2-Factor OTP has been sent to your registered phone number</p>
                                <input 
                                    type="text" 
                                    maxLength="6"
                                    placeholder="123456"
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value)}
                                    style={{
                                        padding: "10px",
                                        borderRadius: "8px",
                                        border: "2px solid #2563eb",
                                        width: "180px",
                                        textAlign: "center",
                                        fontSize: "20px",
                                        letterSpacing: "4px",
                                        outline: "none"
                                    }}
                                    required
                                    autoFocus
                                />
                                <div style={{ display: "flex", gap: "10px", width: "100%", maxWidth: "220px" }}>
                                    <button type="button" onClick={handleBackToInput} style={{ flex: 1, padding: "8px", background: "#f1f5f9", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
                                    <button type="submit" style={{ flex: 1, padding: "8px", background: "#2563eb", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" }}>Verify</button>
                                </div>
                            </form>
                        )}

                        {/* Animated Checkmark Success Panel */}
                        {step === "success" && (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "12px" }}>
                                <div style={{
                                    width: "80px",
                                    height: "80px",
                                    borderRadius: "50%",
                                    backgroundColor: "#dcfce7",
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    color: "#15803d",
                                    fontSize: "40px",
                                    fontWeight: "bold",
                                    animation: "scaleIn 0.4s ease-out"
                                }}>
                                    ✓
                                </div>
                                <style>{`@keyframes scaleIn { 0% { transform: scale(0.3); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }`}</style>
                                <p style={{ fontSize: "18px", fontWeight: "700", color: "#15803d" }}>
                                    Payment Successful!
                                </p>
                                <p style={{ fontSize: "13px", color: "#64748b" }}>
                                    Funds credited instantly. Thank you!
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RazorpayModal;
