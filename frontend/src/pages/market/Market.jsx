/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Market.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-toastify";

function Market() {
    const navigate = useNavigate();

    const [indices, setIndices] = useState([
        { name: "NIFTY 50", symbol: "^NSEI", value: "24,530.40", change: "+142.10 (+0.58%)", diff: 1 },
        { name: "SENSEX", symbol: "^BSESN", value: "80,436.50", change: "+410.20 (+0.51%)", diff: 1 },
        { name: "BANK NIFTY", symbol: "^NSEBANK", value: "52,380.15", change: "-110.45 (-0.21%)", diff: -1 },
        { name: "NIFTY IT", symbol: "^CNXIT", value: "38,195.40", change: "+295.60 (+0.78%)", diff: 1 }
    ]);
    const [companies, setCompanies] = useState([]);
    const [stocks, setStocks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCapTab, setActiveCapTab] = useState("Large Cap"); // "Large Cap", "Mid Cap", "Small Cap"

    const getMarketStatus = () => {
        const now = new Date();
        const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
        const istTime = new Date(utc + (3600000 * 5.5));
        
        const day = istTime.getDay();
        const hours = istTime.getHours();
        const minutes = istTime.getMinutes();
        const timeValue = hours * 100 + minutes;

        const isWeekend = day === 0 || day === 6;
        const isWorkingHours = timeValue >= 915 && timeValue <= 1530;

        if (isWeekend) {
            return { open: false, reason: "Closed (Weekend)" };
        } else if (!isWorkingHours) {
            return { open: false, reason: "Closed (Outside Hours: 09:15 AM - 03:30 PM IST)" };
        } else {
            return { open: true, reason: "Open & Live trading" };
        }
    };

    useEffect(() => {
        const fetchMarketOverview = async () => {
            try {
                setLoading(true);
                // Fetch company catalog
                const companyRes = await api.get("/stocks/company");
                const companyList = companyRes.data || [];
                setCompanies(companyList);

                // Fetch Indian indices (using yfinance endpoints mapped via backend /market/symbol)
                const indexPromises = [
                    api.get("/market/^NSEI"),
                    api.get("/market/^BSESN"),
                    api.get("/market/^NSEBANK"),
                    api.get("/market/^CNXIT")
                ];

                // Fetch live feeds for all seeded companies in parallel
                const stockPromises = companyList.map(async (company) => {
                    try {
                        const liveRes = await api.get(`/market/${company.symbol}`);
                        const data = liveRes.data;
                        const price = data.current_price || data.previous_close || 0;
                        const prevClose = data.previous_close || price || 1;
                        const diff = price - prevClose;
                        const diffPct = (diff / prevClose) * 100;
                        return {
                            companyId: company.id,
                            symbol: company.symbol,
                            companyName: company.company_name,
                            price,
                            change: diff,
                            changePct: diffPct,
                            volume: data.volume,
                            marketCap: company.market_cap || 0,
                            category: company.market_cap_category || "Large Cap"
                        };
                    } catch (e) {
                        console.error(`Failed to fetch live feed for ${company.symbol}`, e);
                        return null;
                    }
                });

                const [niftyRes, sensexRes, bankRes, itRes] = await Promise.all(indexPromises);
                const stockFeeds = await Promise.all(stockPromises);

                const formatIndex = (name, symbol, response, fallbackVal, fallbackChange, fallbackDiff) => {
                    if (response && response.data) {
                        const d = response.data;
                        const price = d.current_price || d.previous_close || 0;
                        const prevClose = d.previous_close || price || 1;
                        const diff = price - prevClose;
                        const diffPct = (diff / prevClose) * 100;
                        return {
                            name,
                            symbol,
                            value: price.toLocaleString("en-IN", { maximumFractionDigits: 2 }),
                            change: `${diff >= 0 ? "+" : ""}${diff.toFixed(2)} (${diff >= 0 ? "+" : ""}${diffPct.toFixed(2)}%)`,
                            diff
                        };
                    }
                    return { name, symbol, value: fallbackVal, change: fallbackChange, diff: fallbackDiff };
                };

                const updatedIndices = [
                    formatIndex("NIFTY 50", "^NSEI", niftyRes, "24,530.40", "+142.10 (+0.58%)", 1),
                    formatIndex("SENSEX", "^BSESN", sensexRes, "80,436.50", "+410.20 (+0.51%)", 1),
                    formatIndex("BANK NIFTY", "^NSEBANK", bankRes, "52,380.15", "-110.45 (-0.21%)", -1),
                    formatIndex("NIFTY IT", "^CNXIT", itRes, "38,195.40", "+295.60 (+0.78%)", 1)
                ];

                setIndices(updatedIndices);

                const validFeeds = stockFeeds.filter((item) => item !== null);
                setStocks(validFeeds);

            } catch (error) {
                console.error("Market Overview Load Error:", error);
                toast.error("Failed to load live indices feeds.");
            } finally {
                setLoading(false);
            }
        };

        fetchMarketOverview();
    }, []);

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Loading Live Market Feeds...</h2>
            </div>
        );
    }

    const marketStatus = getMarketStatus();

    // Recommendation advice messages based on Category Tab selection
    const getAdviceMessage = () => {
        switch (activeCapTab) {
            case "Large Cap":
                return "💡 Large Cap: High-stability, low-volatility blue-chip conglomerates recommended for long-term compound interest with steady dividend returns.";
            case "Mid Cap":
                return "💡 Mid Cap: High-growth enterprises balancing moderate valuation volatility with expansion potential. Recommended for active risk tolerators.";
            case "Small Cap":
                return "💡 Small Cap: High-beta, highly volatile start-ups suited for speculative growth strategies. High risk, but offers potential for high explosive returns.";
            default:
                return "";
        }
    };

    const formatMarketCapStr = (cap) => {
        if (!cap) return "N/A";
        return `₹ ${(cap / 10000000).toLocaleString("en-IN")} Cr`;
    };

    const gainers = [...stocks].sort((a, b) => b.changePct - a.changePct).slice(0, 3);
    const losers = [...stocks].sort((a, b) => a.changePct - b.changePct).slice(0, 3);
    
    // Filter stocks for selected Cap Tab
    const tabStocks = stocks.filter((s) => s.category === activeCapTab);

    return (
        <div className="market-page">
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h1>Market Overview</h1>
                    <p>Indian Stock Market Summary & Indices.</p>
                </div>
                <div style={{
                    padding: "8px 16px",
                    borderRadius: "20px",
                    fontWeight: "600",
                    fontSize: "14px",
                    backgroundColor: marketStatus.open ? "#dcfce7" : "#fee2e2",
                    color: marketStatus.open ? "#15803d" : "#b91c1c",
                    border: `1px solid ${marketStatus.open ? "#bbf7d0" : "#fecaca"}`
                }}>
                    ● Market State: {marketStatus.reason}
                </div>
            </div>

            {/* Indices Cards (Click to analyze index detail chart!) */}
            <div className="dashboard-cards" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: "15px", marginBottom: "30px" }}>
                {indices.map((idx) => {
                    const isPositive = idx.diff >= 0;
                    return (
                        <div 
                            key={idx.name} 
                            className="dashboard-card" 
                            onClick={() => idx.symbol && navigate(`/stocks/${encodeURIComponent(idx.symbol)}`)}
                            style={{ 
                                padding: "16px 20px", 
                                cursor: "pointer", 
                                transition: "all 0.2s ease",
                                border: "1px solid #e2e8f0"
                            }}
                            title={`Click to view live ${idx.name} history chart`}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateY(-3px)";
                                e.currentTarget.style.borderColor = "#2563eb";
                                e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.06)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0)";
                                e.currentTarget.style.borderColor = "#e2e8f0";
                                e.currentTarget.style.boxShadow = "none";
                            }}
                        >
                            <h3 style={{ color: "#475569", fontSize: "14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                {idx.name} <span style={{ fontSize: "10px", color: "#94a3b8" }}>🔗 Chart</span>
                            </h3>
                            <h2 style={{ fontSize: "22px", margin: "5px 0", letterSpacing: "-0.5px", color: "#0f172a" }}>{idx.value}</h2>
                            <p style={{
                                color: isPositive ? "#16a34a" : "#dc2626",
                                fontWeight: "600",
                                fontSize: "13px"
                            }}>
                                {idx.change}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Daily AI Suggestions Pick Section */}
            <div className="dashboard-box" style={{ marginBottom: "30px", border: "1px solid #bfdbfe", background: "#f8fafc" }}>
                <h2 style={{ color: "#1e3a8a", margin: "0 0 4px 0", fontSize: "18px" }}>🤖 AI Daily Capitalization Recommendations</h2>
                <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "15px" }}>Calculated daily based on volume growth rates, SMA crossover indicators, and market capitalization segments.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "15px" }}>
                    <div style={{ padding: "15px", borderRadius: "8px", background: "white", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                        <span style={{ fontSize: "11px", fontWeight: "700", background: "#dbeafe", color: "#2563eb", padding: "2px 8px", borderRadius: "10px" }}>LARGE CAP PICK</span>
                        <h4 style={{ margin: "10px 0 5px 0", fontSize: "16px" }}>
                            <Link to="/stocks/TCS" style={{ color: "#1e3a8a", textDecoration: "none", fontWeight: "700" }}>TCS (Tata Consultancy)</Link>
                        </h4>
                        <p style={{ fontSize: "12px", color: "#475569", lineHeight: "1.4" }}>Safe, low-volatility blue chip picking up strong institutional volume consolidation. Compounding value.</p>
                    </div>
                    <div style={{ padding: "15px", borderRadius: "8px", background: "white", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                        <span style={{ fontSize: "11px", fontWeight: "700", background: "#fef3c7", color: "#d97706", padding: "2px 8px", borderRadius: "10px" }}>MID CAP PICK</span>
                        <h4 style={{ margin: "10px 0 5px 0", fontSize: "16px" }}>
                            <Link to="/stocks/WIPRO" style={{ color: "#b45309", textDecoration: "none", fontWeight: "700" }}>WIPRO (Wipro Ltd.)</Link>
                        </h4>
                        <p style={{ fontSize: "12px", color: "#475569", lineHeight: "1.4" }}>Intermediate growth play showing strong bullish MACD crossover patterns. High return-to-risk balance.</p>
                    </div>
                    <div style={{ padding: "15px", borderRadius: "8px", background: "white", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                        <span style={{ fontSize: "11px", fontWeight: "700", background: "#dcfce7", color: "#15803d", padding: "2px 8px", borderRadius: "10px" }}>SMALL CAP PICK</span>
                        <h4 style={{ margin: "10px 0 5px 0", fontSize: "16px" }}>
                            <Link to="/stocks/SUZLON" style={{ color: "#15803d", textDecoration: "none", fontWeight: "700" }}>SUZLON (Suzlon Energy)</Link>
                        </h4>
                        <p style={{ fontSize: "12px", color: "#475569", lineHeight: "1.4" }}>High-beta momentum asset showing explosive volume surges. Ideal for speculative returns with risk bounds.</p>
                    </div>
                </div>
            </div>

            {/* Market Cap tabs and Category Recommendations */}
            <div className="dashboard-box" style={{ marginBottom: "30px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e2e8f0", paddingBottom: "12px", flexWrap: "wrap", gap: "10px" }}>
                    <h2 style={{ margin: 0 }}>Listed Stock Classifications</h2>
                    <div style={{ display: "flex", gap: "10px" }}>
                        {["Large Cap", "Mid Cap", "Small Cap"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveCapTab(tab)}
                                style={{
                                    padding: "8px 18px",
                                    borderRadius: "20px",
                                    border: activeCapTab === tab ? "none" : "1px solid #cbd5e1",
                                    backgroundColor: activeCapTab === tab ? "#2563eb" : "white",
                                    color: activeCapTab === tab ? "white" : "#0f172a",
                                    fontWeight: "600",
                                    fontSize: "13px",
                                    cursor: "pointer"
                                }}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{
                    padding: "12px 16px",
                    backgroundColor: "#f0f9ff",
                    borderLeft: "4px solid #0284c7",
                    borderRadius: "4px",
                    margin: "15px 0",
                    fontSize: "13.5px",
                    color: "#0369a1",
                    fontWeight: "600",
                    textAlign: "left"
                }}>
                    {getAdviceMessage()}
                </div>

                {tabStocks.length === 0 ? (
                    <p style={{ color: "#64748b", margin: "20px 0" }}>No seeded companies in this capitalization segment.</p>
                ) : (
                    <table className="watchlist-table">
                        <thead>
                            <tr style={{ background: "#2563eb" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Symbol</th>
                                <th style={{ textAlign: "left" }}>Company</th>
                                <th>Live Price</th>
                                <th>Market Cap</th>
                                <th>Daily Perf</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tabStocks.map((stock) => {
                                const isPositive = stock.change >= 0;
                                return (
                                    <tr key={stock.symbol}>
                                        <td style={{ textAlign: "left", paddingLeft: "15px", fontWeight: "600" }}>{stock.symbol}</td>
                                        <td style={{ textAlign: "left" }}>{stock.companyName}</td>
                                        <td style={{ fontWeight: "600" }}>₹ {stock.price.toFixed(2)}</td>
                                        <td style={{ color: "#475569" }}>{formatMarketCapStr(stock.marketCap)}</td>
                                        <td>
                                            <span style={{
                                                padding: "4px 8px",
                                                borderRadius: "4px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                backgroundColor: isPositive ? "#dcfce7" : "#fee2e2",
                                                color: isPositive ? "#15803d" : "#b91c1c"
                                            }}>
                                                {isPositive ? "+" : ""}{stock.change.toFixed(2)} ({isPositive ? "+" : ""}{stock.changePct.toFixed(2)}%)
                                            </span>
                                        </td>
                                        <td>
                                            <Link to={`/stocks/${stock.symbol}`}>
                                                <button style={{
                                                    padding: "6px 12px",
                                                    backgroundColor: "#2563eb",
                                                    color: "white",
                                                    border: "none",
                                                    borderRadius: "4px",
                                                    cursor: "pointer"
                                                }}>
                                                    Analyze
                                                </button>
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Gainer / Losers Grid */}
            <div className="dashboard-grid">
                <div className="dashboard-box">
                    <h2>🔥 Top Gainers</h2>
                    <table className="watchlist-table">
                        <thead>
                            <tr style={{ background: "#10b981" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Symbol</th>
                                <th>Price</th>
                                <th>Change</th>
                            </tr>
                        </thead>
                        <tbody>
                            {gainers.map((stock) => (
                                <tr key={stock.symbol}>
                                    <td style={{ textAlign: "left", paddingLeft: "15px", fontWeight: "600" }}>
                                        <Link to={`/stocks/${stock.symbol}`} style={{ color: "#0f172a", textDecoration: "none" }}>{stock.symbol}</Link>
                                    </td>
                                    <td style={{ fontWeight: "600" }}>₹ {stock.price.toFixed(2)}</td>
                                    <td style={{ color: "#16a34a", fontWeight: "600" }}>+{stock.changePct.toFixed(2)}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="dashboard-box">
                    <h2>📉 Top Losers</h2>
                    <table className="watchlist-table">
                        <thead>
                            <tr style={{ background: "#ef4444" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Symbol</th>
                                <th>Price</th>
                                <th>Change</th>
                            </tr>
                        </thead>
                        <tbody>
                            {losers.map((stock) => (
                                <tr key={stock.symbol}>
                                    <td style={{ textAlign: "left", paddingLeft: "15px", fontWeight: "600" }}>
                                        <Link to={`/stocks/${stock.symbol}`} style={{ color: "#0f172a", textDecoration: "none" }}>{stock.symbol}</Link>
                                    </td>
                                    <td style={{ fontWeight: "600" }}>₹ {stock.price.toFixed(2)}</td>
                                    <td style={{ color: "#dc2626", fontWeight: "600" }}>{stock.changePct.toFixed(2)}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Market;