/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Prediction.jsx
==================================================================
*/

import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-toastify";
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from "recharts";

function Prediction() {
    const location = useLocation();
    const [searchSymbol, setSearchSymbol] = useState("RELIANCE");
    const [symbolToQuery, setSymbolToQuery] = useState("RELIANCE");
    const [predictionData, setPredictionData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Sync symbol from location query params
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const sym = params.get("symbol");
        if (sym) {
            const cleanSym = sym.toUpperCase().trim();
            setSearchSymbol(cleanSym);
            setSymbolToQuery(cleanSym);
        }
    }, [location.search]);

    // Chatbot States
    const [chatMessages, setChatMessages] = useState([]);
    const [userQuery, setUserQuery] = useState("");
    const [chatLoading, setChatLoading] = useState(false);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const fetchPrediction = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/prediction/${symbolToQuery}`);
                setPredictionData(response.data);

                // Reset chat messages for the new stock symbol
                setChatMessages([
                    {
                        sender: "ai",
                        text: `Hello! I am your AI analyst for **${symbolToQuery}**. Ask me about my **business profile**, **financial revenue & profits**, **internet banking / PE ratios**, or **dividend yield**!`
                    }
                ]);
            } catch (error) {
                console.error("ML Prediction Fetch Error:", error);
                toast.error(`Failed to fetch AI prediction for ${symbolToQuery}. Check if it is a valid ticker.`);
            } finally {
                setLoading(false);
            }
        };

        fetchPrediction();
    }, [symbolToQuery]);

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchSymbol.trim() === "") return;
        setSymbolToQuery(searchSymbol.toUpperCase().trim());
    };

    // Chatbot Submit Handler
    const handleChatSubmit = async (e) => {
        e.preventDefault();
        if (userQuery.trim() === "" || chatLoading) return;

        const typedQuery = userQuery;
        setUserQuery("");

        // Append user message
        setChatMessages((prev) => [...prev, { sender: "user", text: typedQuery }]);
        
        try {
            setChatLoading(true);
            const res = await api.post("/chatbot/query", {
                symbol: symbolToQuery,
                message: typedQuery
            });

            // Append AI response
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

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Training AI Model & Forecasting...</h2>
            </div>
        );
    }

    const trendColor = predictionData?.prediction_trend === "Bullish" ? "#16a34a" : 
                       predictionData?.prediction_trend === "Bearish" ? "#dc2626" : "#64748b";

    const recColor = predictionData?.recommendation === "BUY" ? "#16a34a" : 
                     predictionData?.recommendation === "SELL" ? "#dc2626" : "#e59e0b";

    return (
        <div className="prediction-page">
            <div className="page-header">
                <h1>AI Stock Prediction</h1>
                <p>Machine Learning Based Forecasting Models (trained on dynamic Yahoo Finance histories).</p>
            </div>

            {/* Stock Search Input */}
            <div className="dashboard-box" style={{ marginBottom: "25px" }}>
                <h2>Search Ticker for AI Analysis</h2>
                <form onSubmit={handleSearchSubmit} style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                    <input
                        type="text"
                        placeholder="Enter stock ticker symbol (e.g. SBIN, TCS, WIPRO, AAPL)..."
                        value={searchSymbol}
                        onChange={(e) => setSearchSymbol(e.target.value)}
                        style={{
                            flex: 1,
                            padding: "12px 16px",
                            border: "1px solid #cbd5e1",
                            borderRadius: "8px",
                            fontSize: "16px",
                            fontWeight: "600",
                            background: "white",
                            outline: "none"
                        }}
                    />
                    <button
                        type="submit"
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
                        Forecast
                    </button>
                </form>
            </div>

            {predictionData && (
                <>
                    {/* Prediction Summary */}
                    <div className="dashboard-cards" style={{ marginBottom: "25px" }}>
                        <div className="dashboard-card">
                            <h3>Selected Stock</h3>
                            <h2>{predictionData.symbol}</h2>
                            <span style={{ fontSize: "13px", color: "#64748b" }}>
                                Close: ₹ {predictionData.current_price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </span>
                        </div>

                        <div className="dashboard-card">
                            <h3>Tomorrow's Forecast</h3>
                            <h2 style={{ color: trendColor }}>
                                ₹ {predictionData.predicted_price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </h2>
                            <span style={{ fontSize: "13px", fontWeight: "600", color: trendColor }}>
                                {predictionData.change_percentage >= 0 ? "+" : ""}{predictionData.change_percentage.toFixed(2)}% ({predictionData.prediction_trend})
                            </span>
                        </div>

                        <div className="dashboard-card">
                            <h3>Model Confidence</h3>
                            <h2>{predictionData.confidence}</h2>
                            <span style={{ fontSize: "13px", color: "#64748b" }}>Test Fit Score</span>
                        </div>

                        <div className="dashboard-card">
                            <h3>Recommendation</h3>
                            <h2 style={{ color: recColor, fontWeight: "800" }}>
                                {predictionData.recommendation}
                            </h2>
                            <span style={{ fontSize: "13px", color: "#64748b" }}>Suggested Trade Action</span>
                        </div>
                    </div>

                    {/* Reasoning and Timings Section */}
                    <div className="dashboard-grid" style={{ marginBottom: "25px" }}>
                        {/* Technical Checklist */}
                        <div className="dashboard-box">
                            <h2>AI Technical Checklists & Reasons</h2>
                            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "15px" }}>
                                {(predictionData.reasons || []).map((reason, idx) => (
                                    <div key={idx} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                                        <span style={{ color: recColor, fontWeight: "bold" }}>✓</span>
                                        <span style={{ fontSize: "14px", color: "#475569" }}>{reason}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Trade execution Window */}
                        <div className="dashboard-box" style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                            <h2>Optimal Execution Schedule</h2>
                            <div style={{
                                marginTop: "15px",
                                padding: "18px",
                                borderRadius: "8px",
                                backgroundColor: "#f8fafc",
                                borderLeft: `4px solid ${recColor}`
                            }}>
                                <p style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a", marginBottom: "8px" }}>
                                    ⏰ Trade Execution Timings
                                </p>
                                <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
                                    {predictionData.entry_exit_timings}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* AI Chatbot Module */}
                    <div className="dashboard-box" style={{ marginBottom: "25px", display: "flex", flexDirection: "column" }}>
                        <h2>🤖 Ask AI Analyst about {predictionData.symbol}</h2>
                        <p style={{ fontSize: "13px", color: "#64748b", margin: "4px 0 15px 0" }}>
                            Inquire about company profiles, EBITDA earnings, PE valuations, revenue growth rates, or operational summaries.
                        </p>

                        {/* Chat messages viewport */}
                        <div style={{
                            border: "1px solid #cbd5e1",
                            borderRadius: "8px",
                            height: "220px",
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
                                    Typing analysis report...
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Chat input form */}
                        <form onSubmit={handleChatSubmit} style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                            <input
                                type="text"
                                placeholder={`Ask a question (e.g. What is the PE ratio or quarterly revenue growth of ${predictionData.symbol}?)`}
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

                    {/* Forecast Chart */}
                    <div className="dashboard-box" style={{ marginBottom: "25px", minHeight: "400px" }}>
                        <h2>Actual vs Predicted Stock Prices</h2>
                        <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "15px" }}>
                            Solid blue line indicates historical closing prices. Dotted green line represents the ML tomorrow's forecast and next 5 trading days recursive projection.
                        </p>
                        
                        <div style={{ width: "100%", height: 320 }}>
                            <ResponsiveContainer>
                                <LineChart data={predictionData.history} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
                                    <Tooltip formatter={(value, name) => [`₹ ${value.toFixed(2)}`, name === "actual" ? "Actual Close" : "Forecasted Price"]} />
                                    <Legend verticalAlign="top" height={36} />
                                    <Line 
                                        type="monotone" 
                                        dataKey="actual" 
                                        name="actual" 
                                        stroke="#2563eb" 
                                        strokeWidth={2.5} 
                                        dot={false} 
                                        activeDot={{ r: 6 }} 
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="predicted" 
                                        name="predicted" 
                                        stroke="#10b981" 
                                        strokeWidth={2.5} 
                                        strokeDasharray="4 4" 
                                        dot={{ r: 4 }} 
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Model Details */}
                    <div className="dashboard-box">
                        <h2>Model Details & Training Statistics</h2>
                        <table className="prediction-table" style={{ width: "100%", marginTop: "15px", borderCollapse: "collapse" }}>
                            <tbody>
                                <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                                    <td style={{ padding: "12px 0", fontWeight: "600" }}>Algorithm Model</td>
                                    <td style={{ padding: "12px 0", textAlign: "right" }}>{predictionData.algorithm}</td>
                                </tr>
                                <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                                    <td style={{ padding: "12px 0", fontWeight: "600" }}>Model Training R² Accuracy</td>
                                    <td style={{ padding: "12px 0", textAlign: "right" }}>{predictionData.training_accuracy}</td>
                                </tr>
                                <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                                    <td style={{ padding: "12px 0", fontWeight: "600" }}>Historical Training Range</td>
                                    <td style={{ padding: "12px 0", textAlign: "right" }}>1 Year (Daily Interval)</td>
                                </tr>
                                <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                                    <td style={{ padding: "12px 0", fontWeight: "600" }}>Data Source</td>
                                    <td style={{ padding: "12px 0", textAlign: "right" }}>Yahoo Finance NSE Live feeds</td>
                                </tr>
                                <tr>
                                    <td style={{ padding: "12px 0", fontWeight: "600" }}>Feature Columns</td>
                                    <td style={{ padding: "12px 0", textAlign: "right" }}>Lag_1, Lag_2, Lag_3, Lag_4, Lag_5, SMA_5, SMA_10</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}

export default Prediction;