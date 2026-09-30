/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Dashboard.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { API_ENDPOINTS } from "../../utils/constants";
import { toast } from "react-toastify";
import { 
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend 
} from "recharts";

// Curated Sleek Dark/Neon Color Palette for Visual Wow
const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"];

function Dashboard() {
    const navigate = useNavigate();

    const [summary, setSummary] = useState({
        total_holdings: 0,
        total_investment: 0,
        current_value: 0,
        total_profit_loss: 0,
        total_profit_loss_percentage: 0
    });
    const [allocation, setAllocation] = useState([]);
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [performance, setPerformance] = useState({
        total_companies: 0,
        profitable_companies: 0,
        loss_companies: 0,
        neutral_companies: 0,
        total_transactions: 0
    });
    const [topGainers, setTopGainers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [summaryRes, allocationRes, transactionsRes, performanceRes, gainersRes] = await Promise.all([
                    api.get("/dashboard/summary"),
                    api.get("/dashboard/allocation"),
                    api.get("/dashboard/recent-transactions"),
                    api.get("/dashboard/performance"),
                    api.get("/dashboard/top-gainers")
                ]);

                if (summaryRes.data) setSummary(summaryRes.data);
                if (allocationRes.data) setAllocation(allocationRes.data);
                if (transactionsRes.data) setRecentTransactions(transactionsRes.data);
                if (performanceRes.data) setPerformance(performanceRes.data);
                if (gainersRes.data) setTopGainers(gainersRes.data);
            } catch (error) {
                console.error("Dashboard Fetch Error:", error);
                toast.error("Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Format Pie chart data
    const pieData = allocation.map((item) => ({
        name: item.symbol,
        value: item.allocation_percentage,
        currentValue: item.current_value
    }));

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Loading Dashboard Data...</h2>
            </div>
        );
    }

    const pnlColor = summary.total_profit_loss >= 0 ? "#16a34a" : "#dc2626";
    const pnlSign = summary.total_profit_loss >= 0 ? "+" : "";

    return (
        <div className="dashboard-page">
            {/* Page Header */}
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Welcome back! Here is a summary of your portfolio performance.</p>
            </div>

            {/* Summary Cards */}
            <div className="dashboard-cards" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
                <div 
                    className="dashboard-card" 
                    onClick={() => navigate("/stocks")}
                    style={{ cursor: "pointer", transition: "0.2s" }}
                >
                    <h3>Total Holdings</h3>
                    <h2>{summary.total_holdings} Stocks</h2>
                </div>

                <div 
                    className="dashboard-card"
                    onClick={() => navigate("/portfolio")}
                    style={{ cursor: "pointer", transition: "0.2s" }}
                >
                    <h3>Total Investment</h3>
                    <h2>₹ {summary.total_investment.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</h2>
                </div>

                <div 
                    className="dashboard-card"
                    onClick={() => navigate("/portfolio")}
                    style={{ cursor: "pointer", transition: "0.2s" }}
                >
                    <h3>Portfolio Value</h3>
                    <h2>₹ {summary.current_value.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</h2>
                </div>

                <div 
                    className="dashboard-card"
                    onClick={() => navigate("/portfolio")}
                    style={{ cursor: "pointer", transition: "0.2s" }}
                >
                    <h3>Total Profit/Loss</h3>
                    <h2 style={{ color: pnlColor }}>
                        ₹ {pnlSign}{summary.total_profit_loss.toLocaleString("en-IN", { minimumFractionDigits: 2 })} 
                        <span style={{ fontSize: "11px", marginLeft: "4px", fontWeight: "normal", display: "block" }}>
                            ({pnlSign}{summary.total_profit_loss_percentage}%)
                        </span>
                    </h2>
                </div>

                {/* Instant Deposit Shortcut Card */}
                <div 
                    className="dashboard-card"
                    onClick={() => navigate("/account?deposit=true")}
                    style={{ cursor: "pointer", transition: "0.2s", background: "#f0fdf4", border: "1px solid #bbf7d0" }}
                >
                    <h3 style={{ color: "#16a34a" }}>Instant Wallet</h3>
                    <h2 style={{ color: "#15803d" }}>+ Deposit Cash</h2>
                    <span style={{ fontSize: "11px", color: "#16a34a" }}>UPI & Netbanking</span>
                </div>
            </div>

            {/* Dashboard Grid */}
            <div className="dashboard-grid">
                {/* Portfolio Allocation PieChart */}
                <div className="dashboard-box" style={{ display: "flex", flexDirection: "column" }}>
                    <h2>Portfolio Allocation (%)</h2>
                    {pieData.length > 0 ? (
                        <div style={{ width: "100%", height: 260 }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={75}
                                        fill="#8884d8"
                                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value, name, props) => [`${value}% (Value: ₹${props.payload.currentValue})`, "Allocation"]} />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", border: "1px dashed #ddd", borderRadius: "8px", margin: "10px 0" }}>
                            <p style={{ color: "#64748b" }}>No active investments to show.</p>
                        </div>
                    )}
                </div>

                {/* Portfolio Performance Summary */}
                <div className="dashboard-box">
                    <h2>Holding Status Summary</h2>
                    <div style={{ marginTop: "15px", display: "flex", flexDirection: "column", gap: "12px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
                            <span>Profitable Holdings</span>
                            <span style={{ fontWeight: "600", color: "#16a34a" }}>{performance.profitable_companies} Companies</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
                            <span>Unprofitable Holdings</span>
                            <span style={{ fontWeight: "600", color: "#dc2626" }}>{performance.loss_companies} Companies</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
                            <span>Break-Even / Neutral Holdings</span>
                            <span style={{ fontWeight: "600", color: "#64748b" }}>{performance.neutral_companies} Companies</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
                            <span>Total Unique Companies Owned</span>
                            <span style={{ fontWeight: "600" }}>{performance.total_companies}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span>Total Account Transactions</span>
                            <span style={{ fontWeight: "600", color: "#2563eb" }}>{performance.total_transactions} Trades</span>
                        </div>
                    </div>
                </div>

                {/* Top Performers / Gainers */}
                <div className="dashboard-box" style={{ gridColumn: "span 2" }}>
                    <h2>Your Top Performing Stocks</h2>
                    {topGainers.length > 0 ? (
                        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "15px" }}>
                            <thead>
                                <tr style={{ textAlign: "left", borderBottom: "2px solid #e2e8f0" }}>
                                    <th style={{ padding: "10px 0" }}>Symbol</th>
                                    <th>Company</th>
                                    <th style={{ textAlign: "right" }}>Invested Amount</th>
                                    <th style={{ textAlign: "right" }}>Current Value</th>
                                    <th style={{ textAlign: "right" }}>Profit / Loss</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topGainers.map((gainer) => (
                                    <tr 
                                        key={gainer.symbol} 
                                        onClick={() => navigate(`/stocks/${gainer.symbol}`)}
                                        style={{ borderBottom: "1px solid #f1f5f9", cursor: "pointer" }}
                                    >
                                        <td style={{ padding: "12px 0", fontWeight: "600", color: "#2563eb" }}>{gainer.symbol}</td>
                                        <td>{gainer.company_name}</td>
                                        <td style={{ textAlign: "right" }}>₹ {gainer.invested_amount.toLocaleString("en-IN")}</td>
                                        <td style={{ textAlign: "right" }}>₹ {gainer.current_value.toLocaleString("en-IN")}</td>
                                        <td style={{ textAlign: "right", color: gainer.profit_loss >= 0 ? "#16a34a" : "#dc2626", fontWeight: "600" }}>
                                            ₹ {gainer.profit_loss >= 0 ? "+" : ""}{gainer.profit_loss.toLocaleString("en-IN")} ({gainer.profit_percentage}%)
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div style={{ padding: "20px 0", textAlign: "center", color: "#64748b" }}>
                            No gainers found. Start investing to analyze stock returns!
                        </div>
                    )}
                </div>

                {/* Recent Transactions list */}
                <div className="dashboard-box" style={{ gridColumn: "span 2" }}>
                    <h2>Recent Portfolio Activity</h2>
                    {recentTransactions.length > 0 ? (
                        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "15px" }}>
                            <thead>
                                <tr style={{ textAlign: "left", borderBottom: "2px solid #e2e8f0" }}>
                                    <th style={{ padding: "10px 0" }}>Date</th>
                                    <th>Symbol</th>
                                    <th>Type</th>
                                    <th style={{ textAlign: "right" }}>Quantity</th>
                                    <th style={{ textAlign: "right" }}>Trade Price</th>
                                    <th style={{ textAlign: "right" }}>Total Volume</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentTransactions.map((tx) => (
                                    <tr 
                                        key={tx.transaction_id} 
                                        onClick={() => navigate(`/stocks/${tx.symbol}`)}
                                        style={{ borderBottom: "1px solid #f1f5f9", cursor: "pointer" }}
                                    >
                                        <td style={{ padding: "12px 0", color: "#64748b" }}>
                                            {new Date(tx.transaction_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </td>
                                        <td style={{ fontWeight: "600", color: "#2563eb" }}>{tx.symbol}</td>
                                        <td>
                                            <span style={{
                                                padding: "4px 8px",
                                                borderRadius: "4px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                backgroundColor: tx.transaction_type === "BUY" ? "#dcfce7" : "#fee2e2",
                                                color: tx.transaction_type === "BUY" ? "#15803d" : "#b91c1c"
                                            }}>
                                                {tx.transaction_type}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: "right" }}>{tx.quantity}</td>
                                        <td style={{ textAlign: "right" }}>₹ {tx.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                        <td style={{ textAlign: "right", fontWeight: "600" }}>₹ {tx.total_amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div style={{ padding: "20px 0", textAlign: "center", color: "#64748b" }}>
                            No trade activity recorded yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;