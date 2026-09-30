/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : AccountStatement.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-toastify";
import RazorpayModal from "../../components/RazorpayModal";

function AccountStatement() {
    const location = useLocation();

    const [balance, setBalance] = useState(0);
    const [statement, setStatement] = useState([]);
    const [loading, setLoading] = useState(true);

    // Deposit Amount input phase
    const [showAmountInputModal, setShowAmountInputModal] = useState(false);
    const [depositAmount, setDepositAmount] = useState("");

    // Razorpay Integration
    const [showRazorpay, setShowRazorpay] = useState(false);
    const [amountToPay, setAmountToPay] = useState(0);

    // Withdraw Phase
    const [showWithdrawModal, setShowWithdrawModal] = useState(false);
    const [withdrawAmount, setWithdrawAmount] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    const fetchAccountData = async () => {
        try {
            setLoading(true);
            const [balanceRes, statementRes] = await Promise.all([
                api.get("/account/balance"),
                api.get("/account/statement")
            ]);
            setBalance(balanceRes.data.balance || 0);
            setStatement(statementRes.data || []);
        } catch (error) {
            console.error("Account Fetch Error", error);
            toast.error("Failed to load account details.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccountData();
    }, []);

    // Check location query string on load
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        if (params.get("deposit") === "true") {
            setDepositAmount("");
            setShowAmountInputModal(true);
        }
    }, [location.search]);

    const handleAmountSubmit = (e) => {
        e.preventDefault();
        const value = parseFloat(depositAmount);
        if (isNaN(value) || value <= 0) {
            toast.error("Please enter a valid amount.");
            return;
        }
        setAmountToPay(value);
        setShowAmountInputModal(false);
        setShowRazorpay(true);
    };

    const handleDepositSuccess = async () => {
        try {
            const res = await api.post("/account/deposit", { amount: amountToPay });
            
            // Sync local storage profile balance
            const cachedUser = localStorage.getItem("user");
            if (cachedUser) {
                const u = JSON.parse(cachedUser);
                u.balance = res.data.balance;
                localStorage.setItem("user", JSON.stringify(u));
            }
            
            toast.success(`Funded ₹${amountToPay.toLocaleString("en-IN")} successfully via Razorpay UPI.`);
            setDepositAmount("");
            fetchAccountData();
        } catch (error) {
            console.error("Deposit Credit Error", error);
            toast.error("Failed to credit funds to your wallet.");
        }
    };

    const handleWithdrawSubmit = async (e) => {
        e.preventDefault();
        const value = parseFloat(withdrawAmount);
        if (isNaN(value) || value <= 0) {
            toast.error("Amount must be greater than zero.");
            return;
        }

        try {
            setActionLoading(true);
            const res = await api.post("/account/withdraw", { amount: value });
            const cachedUser = localStorage.getItem("user");
            if (cachedUser) {
                const u = JSON.parse(cachedUser);
                u.balance = res.data.balance;
                localStorage.setItem("user", JSON.stringify(u));
            }
            toast.success(`Successfully withdrew ₹${value.toLocaleString("en-IN")} via instant bank transfer.`);
            setWithdrawAmount("");
            setShowWithdrawModal(false);
            fetchAccountData();
        } catch (error) {
            console.error("Withdraw Error", error);
            toast.error(error.response?.data?.detail || "Withdrawal failed.");
        } finally {
            setActionLoading(false);
        }
    };

    const handlePrintPDF = () => {
        window.print();
    };

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Loading Account Details...</h2>
            </div>
        );
    }

    return (
        <div className="account-statement-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h1>Wallet & Statements</h1>
                    <p>Manage your account funds, deposits, withdrawals, and trade transaction statements.</p>
                </div>
                <button 
                    onClick={handlePrintPDF}
                    style={{
                        padding: "10px 18px",
                        backgroundColor: "#475569",
                        color: "white",
                        borderRadius: "8px",
                        fontWeight: "600",
                        fontSize: "14px",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px"
                    }}
                >
                    🖨️ Save Statement PDF
                </button>
            </div>

            {/* Balance Card & Buttons */}
            <div className="dashboard-cards" style={{ gridTemplateColumns: "1fr", marginBottom: "30px" }}>
                <div className="dashboard-card" style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "30px",
                    background: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
                    color: "white"
                }}>
                    <div>
                        <h3 style={{ color: "#93c5fd", marginBottom: "8px" }}>Available Trading Balance</h3>
                        <h2 style={{ fontSize: "36px", fontWeight: "700" }}>
                            ₹ {balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </h2>
                    </div>
                    <div style={{ display: "flex", gap: "15px" }}>
                        <button 
                            onClick={() => { setDepositAmount(""); setShowAmountInputModal(true); }}
                            style={{
                                padding: "12px 24px",
                                backgroundColor: "#10b981",
                                color: "white",
                                fontWeight: "600",
                                borderRadius: "8px",
                                border: "none",
                                cursor: "pointer"
                            }}
                        >
                            + Deposit Funds
                        </button>
                        <button 
                            onClick={() => { setWithdrawAmount(""); setShowWithdrawModal(true); }}
                            style={{
                                padding: "12px 24px",
                                backgroundColor: "#ef4444",
                                color: "white",
                                fontWeight: "600",
                                borderRadius: "8px",
                                border: "none",
                                cursor: "pointer"
                            }}
                        >
                            - Withdraw Funds
                        </button>
                    </div>
                </div>
            </div>

            {/* Statement Table */}
            <div className="dashboard-box">
                <h2>Unified Statement Ledger</h2>
                {statement.length > 0 ? (
                    <table className="portfolio-table" style={{ width: "100%", borderCollapse: "collapse", marginTop: "15px" }}>
                        <thead>
                            <tr style={{ background: "#2563eb" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Transaction Date</th>
                                <th style={{ textAlign: "left" }}>Activity Description</th>
                                <th>Transaction Type</th>
                                <th style={{ textAlign: "right", paddingRight: "15px" }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {statement.map((tx) => {
                                const isCredit = tx.type === "DEPOSIT" || tx.type === "SELL";
                                return (
                                    <tr key={tx.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                        <td style={{ textAlign: "left", paddingLeft: "15px", color: "#64748b", padding: "14px 10px" }}>
                                            {new Date(tx.transaction_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </td>
                                        <td style={{ textAlign: "left", color: "#0f172a" }}>{tx.description}</td>
                                        <td>
                                            <span style={{
                                                padding: "4px 8px",
                                                borderRadius: "4px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                backgroundColor: isCredit ? "#dcfce7" : "#fee2e2",
                                                color: isCredit ? "#15803d" : "#b91c1c"
                                            }}>
                                                {tx.type}
                                            </span>
                                        </td>
                                        <td style={{
                                            textAlign: "right",
                                            paddingRight: "15px",
                                            fontWeight: "700",
                                            color: isCredit ? "#16a34a" : "#dc2626"
                                        }}>
                                            {isCredit ? "+" : "-"} ₹ {tx.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ) : (
                    <div style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
                        No ledger history found. Deposits, withdrawals, and stock trades will be listed here.
                    </div>
                )}
            </div>

            {/* Enter Amount Modal prior to payment checkout */}
            {showAmountInputModal && (
                <div style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    backgroundColor: "rgba(0,0,0,0.5)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    zIndex: 999
                }}>
                    <div className="dashboard-box" style={{ width: "400px", padding: "30px" }}>
                        <h2>Deposit Funds</h2>
                        <form onSubmit={handleAmountSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "15px" }}>
                            <div>
                                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600", fontSize: "14px" }}>
                                    Amount to Add (INR)
                                </label>
                                <input
                                    type="number"
                                    min="100"
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(e.target.value)}
                                    placeholder="Enter amount (e.g. 5000)"
                                    style={{ width: "100%", padding: "10px", borderRadius: "6px", outline: "none" }}
                                    required
                                    autoFocus
                                />
                            </div>
                            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "10px" }}>
                                <button 
                                    type="button" 
                                    onClick={() => setShowAmountInputModal(false)}
                                    style={{ padding: "8px 16px", backgroundColor: "#64748b", color: "white", borderRadius: "6px" }}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    style={{ padding: "8px 16px", backgroundColor: "#10b981", color: "white", borderRadius: "6px" }}
                                >
                                    Proceed to Pay
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Razorpay Gateway Checkout Wizard */}
            <RazorpayModal
                isOpen={showRazorpay}
                onClose={() => setShowRazorpay(false)}
                amount={amountToPay}
                onSuccess={handleDepositSuccess}
            />

            {/* Withdraw Modal */}
            {showWithdrawModal && (
                <div style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    backgroundColor: "rgba(0,0,0,0.5)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    zIndex: 999
                }}>
                    <div className="dashboard-box" style={{ width: "400px", padding: "30px" }}>
                        <h2>Withdraw Funds</h2>
                        <form onSubmit={handleWithdrawSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "15px" }}>
                            <div>
                                <label style={{ display: "block", marginBottom: "5px", fontWeight: "600", fontSize: "14px" }}>
                                    Amount to Withdraw (INR)
                                </label>
                                <input
                                    type="number"
                                    min="100"
                                    value={withdrawAmount}
                                    onChange={(e) => setWithdrawAmount(e.target.value)}
                                    placeholder="Enter amount (e.g. 5000)"
                                    style={{ width: "100%", padding: "10px", borderRadius: "6px", outline: "none" }}
                                    required
                                    autoFocus
                                />
                            </div>
                            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "10px" }}>
                                <button 
                                    type="button" 
                                    onClick={() => setShowWithdrawModal(false)}
                                    style={{ padding: "8px 16px", backgroundColor: "#64748b", color: "white", borderRadius: "6px" }}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={actionLoading}
                                    style={{ padding: "8px 16px", backgroundColor: "#ef4444", color: "white", borderRadius: "6px" }}
                                >
                                    {actionLoading ? "Processing..." : "Confirm Withdrawal"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AccountStatement;
