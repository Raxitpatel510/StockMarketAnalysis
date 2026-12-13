/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Portfolio.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-toastify";

function Portfolio() {
    const [holdings, setHoldings] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [prices, setPrices] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPortfolioData = async () => {
            try {
                setLoading(true);
                // Fetch holdings, companies, and transactions in parallel
                const [holdingsRes, companiesRes, transactionsRes] = await Promise.all([
                    api.get("/portfolio/").catch(() => ({ data: [] })),
                    api.get("/stocks/company").catch(() => ({ data: [] })),
                    api.get("/portfolio/transactions").catch(() => ({ data: [] }))
                ]);

                const userHoldings = holdingsRes.data || [];
                const companiesList = companiesRes.data || [];
                setHoldings(userHoldings);
                setCompanies(companiesList);
                setTransactions(transactionsRes.data || []);

                // Fetch latest stock prices only for active holdings to show current valuation
                const activeOnly = userHoldings.filter((h) => h.quantity > 0);
                const pricePromises = activeOnly.map(async (h) => {
                    try {
                        const priceRes = await api.get(`/stocks/latest/${h.company_id}`);
                        return { companyId: h.company_id, price: priceRes.data.close_price };
                    } catch (e) {
                        console.error(`Failed to fetch current price for company ID ${h.company_id}`, e);
                        return { companyId: h.company_id, price: h.average_price };
                    }
                });

                const priceResults = await Promise.all(pricePromises);
                const priceMap = {};
                priceResults.forEach((res) => {
                    priceMap[res.companyId] = res.price;
                });
                setPrices(priceMap);

            } catch (error) {
                console.error("Failed to load portfolio details", error);
                toast.error("Failed to fetch portfolio data.");
            } finally {
                setLoading(false);
            }
        };

        fetchPortfolioData();
    }, []);

    // Create lookup maps
    const companyMap = {};
    companies.forEach((c) => {
        companyMap[c.id] = c;
    });

    const portfolioMap = {};
    holdings.forEach((h) => {
        portfolioMap[h.id] = h;
    });

    // Separate active and closed positions
    const activeHoldings = holdings.filter((h) => h.quantity > 0);
    const closedHoldings = holdings.filter((h) => h.quantity === 0);

    // Calculations for Active Holdings
    const totalInvestment = activeHoldings.reduce(
        (total, h) => total + h.invested_amount,
        0
    );

    const currentValue = activeHoldings.reduce(
        (total, h) => {
            const currentPrice = prices[h.company_id] || h.average_price;
            return total + (currentPrice * h.quantity);
        },
        0
    );

    const profitLoss = currentValue - totalInvestment;
    const profitLossPct = totalInvestment > 0 ? (profitLoss / totalInvestment) * 100 : 0;

    // Calculation for Total Realized PnL (Closed positions)
    const totalRealizedPnL = closedHoldings.reduce(
        (total, h) => total + h.profit_loss,
        0
    );

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Loading Portfolio Data...</h2>
            </div>
        );
    }

    const pnlColor = profitLoss >= 0 ? "#16a34a" : "#dc2626";
    const pnlSign = profitLoss >= 0 ? "+" : "";

    return (
        <div className="portfolio-page">
            <div className="page-header">
                <h1>My Portfolio</h1>
                <p>Track your investment growth and trade execution history.</p>
            </div>

            {/* Summary cards */}
            <div className="dashboard-cards">
                <div className="dashboard-card">
                    <h3>Total Active Investment</h3>
                    <h2>₹ {totalInvestment.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Active Portfolio Value</h3>
                    <h2>₹ {currentValue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Unrealized Returns (P/L)</h3>
                    <h2 style={{ color: pnlColor }}>
                        ₹ {pnlSign}{profitLoss.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        <span style={{ fontSize: "13px", marginLeft: "6px", fontWeight: "normal" }}>
                            ({pnlSign}{profitLossPct.toFixed(2)}%)
                        </span>
                    </h2>
                </div>

                <div className="dashboard-card">
                    <h3>Total Realized Profit</h3>
                    <h2 style={{ color: totalRealizedPnL >= 0 ? "#16a34a" : "#dc2626" }}>
                        ₹ {totalRealizedPnL >= 0 ? "+" : ""}{totalRealizedPnL.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </h2>
                </div>
            </div>

            {/* Active Holdings Table */}
            <div className="dashboard-box" style={{ marginBottom: "30px" }}>
                <h2>Active Stock Holdings</h2>
                {activeHoldings.length > 0 ? (
                    <table className="portfolio-table" style={{ marginTop: "15px", width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#2563eb" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Symbol</th>
                                <th style={{ textAlign: "left" }}>Company</th>
                                <th>Quantity</th>
                                <th>Avg. Cost</th>
                                <th>Live Price</th>
                                <th>Total Cost</th>
                                <th>Current Value</th>
                                <th>Returns (P/L)</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activeHoldings.map((h) => {
                                const comp = companyMap[h.company_id];
                                const livePrice = prices[h.company_id] || h.average_price;
                                const holdingVal = livePrice * h.quantity;
                                const holdingPnl = holdingVal - h.invested_amount;
                                const holdingPnlPct = h.invested_amount > 0 ? (holdingPnl / h.invested_amount) * 100 : 0;

                                return (
                                    <tr key={h.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                        <td style={{ textAlign: "left", paddingLeft: "15px", fontWeight: "600", color: "#2563eb", padding: "12px 10px" }}>
                                            {comp ? comp.symbol : `ID: ${h.company_id}`}
                                        </td>
                                        <td style={{ textAlign: "left" }}>{comp ? comp.company_name : "Unknown"}</td>
                                        <td>{h.quantity}</td>
                                        <td>₹ {h.average_price.toFixed(2)}</td>
                                        <td style={{ fontWeight: "600" }}>₹ {livePrice.toFixed(2)}</td>
                                        <td>₹ {h.invested_amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                        <td>₹ {holdingVal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                        <td style={{ color: holdingPnl >= 0 ? "#16a34a" : "#dc2626", fontWeight: "600" }}>
                                            ₹ {holdingPnl >= 0 ? "+" : ""}{holdingPnl.toLocaleString("en-IN", { minimumFractionDigits: 2 })} ({holdingPnl >= 0 ? "+" : ""}{holdingPnlPct.toFixed(2)}%)
                                        </td>
                                        <td>
                                            {comp && (
                                                <Link to={`/stocks/${comp.symbol}`}>
                                                    <button style={{
                                                        padding: "6px 12px",
                                                        backgroundColor: "#2563eb",
                                                        color: "white",
                                                        borderRadius: "4px",
                                                        border: "none",
                                                        cursor: "pointer"
                                                    }}>
                                                        Trade
                                                    </button>
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ) : (
                    <div style={{ textAlign: "center", padding: "45px 0", color: "#64748b" }}>
                        You do not hold any shares currently. Visit the <Link to="/stocks" style={{ color: "#2563eb", fontWeight: "600" }}>Stocks Directory</Link> to buy your first shares!
                    </div>
                )}
            </div>

            {/* Closed Positions Table */}
            <div className="dashboard-box" style={{ marginBottom: "30px" }}>
                <h2>Closed / Archived Positions</h2>
                {closedHoldings.length > 0 ? (
                    <table className="portfolio-table" style={{ marginTop: "15px", width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#475569" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Symbol</th>
                                <th style={{ textAlign: "left" }}>Company</th>
                                <th>Quantity Owned</th>
                                <th>Status</th>
                                <th style={{ textAlign: "right", paddingRight: "15px" }}>Realized Profit / Loss</th>
                            </tr>
                        </thead>
                        <tbody>
                            {closedHoldings.map((h) => {
                                const comp = companyMap[h.company_id];
                                return (
                                    <tr key={h.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                        <td style={{ textAlign: "left", paddingLeft: "15px", fontWeight: "600", color: "#475569", padding: "12px 10px" }}>
                                            {comp ? comp.symbol : `ID: ${h.company_id}`}
                                        </td>
                                        <td style={{ textAlign: "left" }}>{comp ? comp.company_name : "Unknown"}</td>
                                        <td>0 shares</td>
                                        <td>
                                            <span style={{ padding: "4px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "600", backgroundColor: "#e2e8f0", color: "#475569" }}>
                                                CLOSED
                                            </span>
                                        </td>
                                        <td style={{
                                            textAlign: "right",
                                            paddingRight: "15px",
                                            color: h.profit_loss >= 0 ? "#16a34a" : "#dc2626",
                                            fontWeight: "700"
                                        }}>
                                            ₹ {h.profit_loss >= 0 ? "+" : ""}{h.profit_loss.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ) : (
                    <div style={{ textAlign: "center", padding: "20px 0", color: "#64748b", fontSize: "13px" }}>
                        No closed positions. Fully sold assets will be archived here.
                    </div>
                )}
            </div>

            {/* Transactions History Table */}
            <div className="dashboard-box">
                <h2>Trade Execution History</h2>
                {transactions.length > 0 ? (
                    <table className="portfolio-table" style={{ marginTop: "15px", width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#2563eb" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Date</th>
                                <th style={{ textAlign: "left" }}>Symbol</th>
                                <th>Type</th>
                                <th>Quantity</th>
                                <th>Trade Price</th>
                                <th>Total Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((tx) => {
                                const port = portfolioMap[tx.portfolio_id];
                                const compId = port ? port.company_id : null;
                                const comp = compId ? companyMap[compId] : null;

                                return (
                                    <tr key={tx.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                        <td style={{ textAlign: "left", paddingLeft: "15px", color: "#64748b", padding: "12px 10px" }}>
                                            {new Date(tx.transaction_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </td>
                                        <td style={{ textAlign: "left", fontWeight: "600", color: "#2563eb" }}>
                                            {comp ? comp.symbol : "Stock Asset"}
                                        </td>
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
                                        <td>{tx.quantity}</td>
                                        <td>₹ {tx.price.toFixed(2)}</td>
                                        <td style={{ fontWeight: "600" }}>₹ {tx.total_amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ) : (
                    <div style={{ textAlign: "center", padding: "30px 0", color: "#64748b" }}>
                        No transactions found.
                    </div>
                )}
            </div>
        </div>
    );
}

export default Portfolio;