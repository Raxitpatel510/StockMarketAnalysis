/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : StockDetails.jsx
==================================================================
*/

import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-toastify";
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";

function StockDetails() {
    const { symbol } = useParams();

    const [company, setCompany] = useState({
        id: 0,
        company_name: "Loading...",
        symbol: "",
        sector: "",
        industry: "",
        description: "",
        website: ""
    });

    const [liveData, setLiveData] = useState({
        current_price: 0,
        open_price: 0,
        high_price: 0,
        low_price: 0,
        volume: 0,
        trading_date: ""
    });

    const [history, setHistory] = useState([]);
    const [period, setPeriod] = useState("1mo"); // "1mo", "3mo", "1y"

    // Watchlist States
    const [isWatchlisted, setIsWatchlisted] = useState(false);
    const [watchlistId, setWatchlistId] = useState(null);

    // Buy/Sell States
    const [tradeType, setTradeType] = useState("BUY");
    const [quantity, setQuantity] = useState(1);
    
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    // Chatbot States
    const [chatMessages, setChatMessages] = useState([]);
    const [userQuery, setUserQuery] = useState("");
    const [chatLoading, setChatLoading] = useState(false);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                
                let companyInfo;
                try {
                    const companyRes = await api.get(`/stocks/company/${symbol}`);
                    companyInfo = companyRes.data;
                } catch (e) {
                    console.log("Symbol not seeded yet. Seeding via prediction engine...", e);
                    // Trigger prediction to seed the stock in SQLite
                    await api.get(`/prediction/${symbol}`);
                    // Retry fetching company details
                    const retryRes = await api.get(`/stocks/company/${symbol}`);
                    companyInfo = retryRes.data;
                }
                
                setCompany(companyInfo);

                // Fetch Live stock data & History
                const [liveRes, historyRes, watchlistRes] = await Promise.all([
                    api.get(`/market/${symbol}`),
                    api.get(`/market/history/${symbol}?period=${period}`),
                    api.get("/watchlist/")
                ]);

                setLiveData(liveRes.data);
                if (historyRes.data && historyRes.data.records) {
                    setHistory(historyRes.data.records);
                }

                // Check watchlist status
                const watchlistedItem = (watchlistRes.data || []).find(
                    (item) => item.company_id === companyInfo.id
                );
                if (watchlistedItem) {
                    setIsWatchlisted(true);
                    setWatchlistId(watchlistedItem.id);
                } else {
                    setIsWatchlisted(false);
                    setWatchlistId(null);
                }

            } catch (error) {
                console.error("Failed to fetch stock details", error);
                toast.error("Error loading stock market data.");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [symbol, period]);

    useEffect(() => {
        if (company && company.symbol) {
            setChatMessages([
                {
                    sender: "ai",
                    text: `Hello! I am your AI analyst for **${company.symbol}**. Ask me about my **business profile**, **financial revenue & profits**, **internet banking / PE ratios**, or **dividend yield**!`
                }
            ]);
        }
    }, [company]);

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages]);

    // Chatbot Submit Handler
    const handleChatSubmit = async (e) => {
        e.preventDefault();
        if (userQuery.trim() === "" || chatLoading) return;

        const typedQuery = userQuery;
        setUserQuery("");

        setChatMessages((prev) => [...prev, { sender: "user", text: typedQuery }]);
        
        try {
            setChatLoading(true);
            const res = await api.post("/chatbot/query", {
                symbol: company.symbol,
                message: typedQuery
            });
            setChatMessages((prev) => [...prev, { sender: "ai", text: res.data.response }]);
        } catch (err) {
            console.error("Chatbot query error", err);
            setChatMessages((prev) => [
                ...prev, 
                { sender: "ai", text: "Sorry, I am facing connectivity issues querying live financial metrics right now. Please try again!" }
            ]);
        } finally {
            setChatLoading(false);
        }
    };

    // Add / Remove from Watchlist
    const handleWatchlistToggle = async () => {
        try {
            if (isWatchlisted) {
                await api.delete(`/watchlist/${company.id}`);
                toast.info(`Removed ${company.symbol} from Watchlist`);
                setIsWatchlisted(false);
                setWatchlistId(null);
            } else {
                const response = await api.post("/watchlist/add", { company_id: company.id });
                toast.success(`Added ${company.symbol} to Watchlist`);
                setIsWatchlisted(true);
                setWatchlistId(response.data.id);
            }
        } catch (e) {
            console.error("Failed to toggle watchlist", e);
            toast.error("Watchlist action failed.");
        }
    };

    // Execute Buy / Sell Trade Order
    const handleTradeSubmit = async (e) => {
        e.preventDefault();
        const sharesCount = parseInt(quantity);
        if (isNaN(sharesCount) || sharesCount <= 0) {
            toast.error("Please enter a valid quantity.");
            return;
        }

        try {
            setActionLoading(true);
            const endpoint = tradeType === "BUY" ? "/portfolio/buy" : "/portfolio/sell";
            const payload = {
                company_id: company.id,
                quantity: sharesCount,
                price: liveData.current_price || liveData.previous_close || 100.0
            };

            await api.post(endpoint, payload);
            
            toast.success(`Success! ${tradeType === "BUY" ? "Bought" : "Sold"} ${sharesCount} shares of ${company.symbol}.`);
            setQuantity(1);
            
            // Sync balance layout updates
            navigate(location.pathname);
        } catch (error) {
            console.error("Trading Order Failed", error);
            toast.error(error.response?.data?.detail || "Transaction failed. Check wallet balance.");
        } finally {
            setActionLoading(false);
        }
    };

    const currentPrice = liveData.current_price || liveData.previous_close || 0;
    const previousClose = liveData.previous_close || currentPrice;
    const priceDiff = currentPrice - previousClose;
    const diffPct = previousClose > 0 ? (priceDiff / previousClose) * 100 : 0;

    return (
        <div className="stock-details-page">
            {/* Header section */}
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                    <h1 style={{ margin: "0 0 8px 0" }}>{company.company_name} ({company.symbol})</h1>
                    <p style={{ color: "#64748b" }}>{company.sector} | {company.industry}</p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button 
                        onClick={handleWatchlistToggle}
                        style={{
                            padding: "10px 18px",
                            backgroundColor: isWatchlisted ? "#e2e8f0" : "#eff6ff",
                            color: isWatchlisted ? "#475569" : "#2563eb",
                            fontWeight: "600",
                            borderRadius: "8px",
                            border: "none",
                            cursor: "pointer"
                        }}
                    >
                        {isWatchlisted ? "⭐ Watchlisted" : "☆ Add Watchlist"}
                    </button>
                    <Link to={`/prediction?symbol=${company.symbol}`}>
                        <button style={{
                            padding: "10px 18px",
                            backgroundColor: "#8b5cf6",
                            color: "white",
                            fontWeight: "600",
                            borderRadius: "8px",
                            border: "none",
                            cursor: "pointer"
                        }}>
                            🧠 AI Price Prediction
                        </button>
                    </Link>
                </div>
            </div>

            {/* Split layout: Chart vs Trade Order form */}
            <div className="dashboard-grid" style={{ gridTemplateColumns: "2.2fr 1fr", gap: "25px", marginBottom: "30px" }}>
                {/* Stock Chart */}
                <div className="dashboard-box" style={{ minHeight: "420px", display: "flex", flexDirection: "column" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                        <div>
                            <span style={{ fontSize: "28px", fontWeight: "700" }}>₹ {currentPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                            <span style={{
                                marginLeft: "12px",
                                fontSize: "14px",
                                fontWeight: "600",
                                color: priceDiff >= 0 ? "#16a34a" : "#dc2626"
                            }}>
                                {priceDiff >= 0 ? "+" : ""}{priceDiff.toFixed(2)} ({priceDiff >= 0 ? "+" : ""}{diffPct.toFixed(2)}%)
                            </span>
                        </div>
                        <div style={{ display: "flex", gap: "5px" }}>
                            {["1mo", "3mo", "1y"].map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPeriod(p)}
                                    style={{
                                        padding: "6px 12px",
                                        borderRadius: "4px",
                                        border: period === p ? "none" : "1px solid #cbd5e1",
                                        backgroundColor: period === p ? "#2563eb" : "white",
                                        color: period === p ? "white" : "#475569",
                                        fontWeight: "600",
                                        fontSize: "12px",
                                        cursor: "pointer"
                                    }}
                                >
                                    {p.toUpperCase()}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ flex: 1, width: "100%", height: 300 }}>
                        {history.length > 0 ? (
                            <ResponsiveContainer>
                                <AreaChart data={history} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                                    <YAxis 
                                        stroke="#64748b" 
                                        fontSize={11} 
                                        domain={["auto", "auto"]} 
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) => `₹${val}`}
                                    />
                                    <Tooltip formatter={(value) => [`₹ ${value.toFixed(2)}`, "Closing Price"]} />
                                    <Area type="monotone" dataKey="close" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPrice)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
                                <p style={{ color: "#64748b" }}>Loading chart data history...</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Trade Order Panel */}
                <div className="dashboard-box" style={{ display: "flex", flexDirection: "column" }}>
                    <h2>Execute Order</h2>
                    <div style={{ display: "flex", margin: "15px 0", backgroundColor: "#f1f5f9", borderRadius: "8px", padding: "4px" }}>
                        <button 
                            onClick={() => setTradeType("BUY")}
                            style={{
                                flex: 1,
                                padding: "8px",
                                borderRadius: "6px",
                                fontWeight: "600",
                                border: "none",
                                backgroundColor: tradeType === "BUY" ? "#16a34a" : "transparent",
                                color: tradeType === "BUY" ? "white" : "#475569",
                                cursor: "pointer"
                            }}
                        >
                            BUY
                        </button>
                        <button 
                            onClick={() => setTradeType("SELL")}
                            style={{
                                flex: 1,
                                padding: "8px",
                                borderRadius: "6px",
                                fontWeight: "600",
                                border: "none",
                                backgroundColor: tradeType === "SELL" ? "#dc2626" : "transparent",
                                color: tradeType === "SELL" ? "white" : "#475569",
                                cursor: "pointer"
                            }}
                        >
                            SELL
                        </button>
                    </div>

                    <form onSubmit={handleTradeSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                        <div>
                            <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontSize: "14px", fontWeight: "500", textAlign: "left" }}>
                                Current Price
                            </label>
                            <input 
                                type="text" 
                                value={`₹ ${currentPrice.toFixed(2)}`} 
                                disabled 
                                style={{ width: "100%", padding: "10px", borderRadius: "6px", background: "#f8fafc", color: "#0f172a", fontWeight: "600" }} 
                            />
                        </div>

                        <div>
                            <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontSize: "14px", fontWeight: "500", textAlign: "left" }}>
                                Quantity
                            </label>
                            <input 
                                type="number" 
                                min="1" 
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", outline: "none" }} 
                                required
                            />
                        </div>

                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "15px", marginTop: "5px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", color: "#475569", fontWeight: "500" }}>
                                <span>Estimated Total</span>
                                <span style={{ color: "#0f172a", fontWeight: "700" }}>
                                    ₹ {(quantity * currentPrice).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={actionLoading}
                            style={{
                                width: "100%",
                                padding: "12px",
                                borderRadius: "8px",
                                fontWeight: "600",
                                color: "white",
                                cursor: "pointer",
                                border: "none",
                                transition: "0.3s",
                                backgroundColor: tradeType === "BUY" ? "#16a34a" : "#dc2626"
                            }}
                        >
                            {actionLoading ? "Processing..." : `${tradeType} SHARES`}
                        </button>
                    </form>
                </div>
            </div>

            {/* Live Statistics & Description */}
            <div className="dashboard-grid" style={{ marginBottom: "30px" }}>
                <div className="dashboard-box">
                    <h2>Live Statistics</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "15px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "6px" }}>
                            <span>Today's Open</span>
                            <span style={{ fontWeight: "600" }}>₹ {(liveData?.open_price || 0).toFixed(2)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "6px" }}>
                            <span>High Price</span>
                            <span style={{ fontWeight: "600", color: "#16a34a" }}>₹ {(liveData?.high_price || 0).toFixed(2)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "6px" }}>
                            <span>Low Price</span>
                            <span style={{ fontWeight: "600", color: "#dc2626" }}>₹ {(liveData?.low_price || 0).toFixed(2)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span>Previous Close</span>
                            <span style={{ fontWeight: "600" }}>₹ {previousClose.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <div className="dashboard-box">
                    <h2>Company Details</h2>
                    <p style={{ marginTop: "10px", color: "#475569", fontSize: "14px", lineHeight: "1.7", textAlign: "left" }}>
                        {company.description || "No description available."}
                    </p>
                    <div style={{ marginTop: "15px", textAlign: "left" }}>
                        <a 
                            href={company.website} 
                            target="_blank" 
                            rel="noreferrer"
                            style={{ color: "#2563eb", fontWeight: "600", fontSize: "14px" }}
                        >
                            🌐 Visit Company Website
                        </a>
                    </div>
                </div>
            </div>

            {/* AI Chatbot Module */}
            <div className="dashboard-box" style={{ marginBottom: "30px", display: "flex", flexDirection: "column" }}>
                <h2>🤖 Ask AI Analyst about {company.symbol}</h2>
                <p style={{ fontSize: "13px", color: "#64748b", margin: "4px 0 15px 0" }}>
                    Inquire about EBITDA metrics, PE valuation cheapness, quarterly growth rates, or operational business models.
                </p>

                <div style={{
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    height: "200px",
                    overflowY: "auto",
                    padding: "15px",
                    backgroundColor: "#f8fafc",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    textAlign: "left"
                }}>
                    {chatMessages.map((msg, index) => {
                        const isAi = msg.sender === "ai";
                        return (
                            <div 
                                key={index}
                                style={{
                                    alignSelf: isAi ? "flex-start" : "flex-end",
                                    maxWidth: "80%",
                                    backgroundColor: isAi ? "white" : "#2563eb",
                                    color: isAi ? "#1e293b" : "white",
                                    padding: "10px 14px",
                                    borderRadius: "12px",
                                    borderTopLeftRadius: isAi ? "0px" : "12px",
                                    borderTopRightRadius: isAi ? "12px" : "0px",
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                                    fontSize: "13.5px",
                                    whiteSpace: "pre-wrap",
                                    lineHeight: "1.5"
                                }}
                            >
                                <strong>{isAi ? "🤖 AI Analyst: " : "👤 You: "}</strong>
                                {msg.text}
                            </div>
                        );
                    })}
                    {chatLoading && (
                        <div style={{ alignSelf: "flex-start", backgroundColor: "white", padding: "10px 14px", borderRadius: "12px", borderTopLeftRadius: "0px", fontSize: "13px", color: "#64748b" }}>
                            Generating analysis report...
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                <form onSubmit={handleChatSubmit} style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                    <input
                        type="text"
                        placeholder={`Ask a question about ${company.symbol} (e.g. What is its PE ratio or annual dividend yield?)`}
                        value={userQuery}
                        onChange={(e) => setUserQuery(e.target.value)}
                        style={{
                            flex: 1,
                            padding: "12px 14px",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            fontSize: "14px",
                            outline: "none"
                        }}
                    />
                    <button
                        type="submit"
                        disabled={chatLoading}
                        style={{
                            padding: "12px 24px",
                            backgroundColor: "#2563eb",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
}

export default StockDetails;