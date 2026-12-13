/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : Watchlist.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-toastify";

function Watchlist() {
    const [watchlist, setWatchlist] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [prices, setPrices] = useState({});
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const fetchWatchlistData = async () => {
        try {
            setLoading(true);
            const [watchlistRes, companiesRes] = await Promise.all([
                api.get("/watchlist/"),
                api.get("/stocks/company")
            ]);

            const listData = watchlistRes.data || [];
            const companyList = companiesRes.data || [];
            setWatchlist(listData);
            setCompanies(companyList);

            // Fetch prices for all watchlisted companies in parallel
            const pricePromises = listData.map(async (item) => {
                try {
                    const priceRes = await api.get(`/stocks/latest/${item.company_id}`);
                    return {
                        companyId: item.company_id,
                        price: priceRes.data.close_price,
                        open: priceRes.data.open_price
                    };
                } catch (e) {
                    console.error(`Failed to fetch price for company ID ${item.company_id}`, e);
                    return { companyId: item.company_id, price: null };
                }
            });

            const priceResults = await Promise.all(pricePromises);
            const priceMap = {};
            priceResults.forEach((res) => {
                if (res.price !== null) {
                    priceMap[res.companyId] = res;
                }
            });
            setPrices(priceMap);

        } catch (error) {
            console.error("Failed to load watchlist", error);
            toast.error("Failed to fetch watchlist.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWatchlistData();
    }, []);

    const removeStock = async (companyId) => {
        try {
            await api.delete(`/watchlist/${companyId}`);
            toast.success("Stock removed from watchlist");
            // Reload watchlist
            fetchWatchlistData();
        } catch (error) {
            console.error("Failed to remove watchlist item", error);
            toast.error("Failed to remove item.");
        }
    };

    const companyMap = {};
    companies.forEach((c) => {
        companyMap[c.id] = c;
    });

    const filteredWatchlist = watchlist.filter((item) => {
        const comp = companyMap[item.company_id];
        if (!comp) return false;
        return (
            comp.symbol.toLowerCase().includes(search.toLowerCase()) ||
            comp.company_name.toLowerCase().includes(search.toLowerCase())
        );
    });

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Loading Watchlist...</h2>
            </div>
        );
    }

    return (
        <div className="watchlist-page">
            <div className="page-header">
                <h1>My Watchlist</h1>
                <p>Monitor your favorite stocks and analyze daily movements.</p>
            </div>

            <input
                className="watchlist-search"
                type="text"
                placeholder="Search Watchlist..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                    width: "100%",
                    padding: "12px",
                    margin: "20px 0",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    fontSize: "16px",
                    background: "white"
                }}
            />

            <div className="dashboard-box">
                {filteredWatchlist.length === 0 ? (
                    <div style={{ padding: "40px", textAlign: "center" }}>
                        <h3>No Stocks in Watchlist</h3>
                        <p style={{ color: "#64748b", marginTop: "10px" }}>
                            Browse the <Link to="/stocks" style={{ color: "#2563eb", fontWeight: "600" }}>stocks list</Link> and add them to your watchlist.
                        </p>
                    </div>
                ) : (
                    <table className="watchlist-table">
                        <thead>
                            <tr style={{ background: "#2563eb" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Symbol</th>
                                <th style={{ textAlign: "left" }}>Company</th>
                                <th>Live Price</th>
                                <th>Daily Performance</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredWatchlist.map((item) => {
                                const comp = companyMap[item.company_id];
                                const priceInfo = prices[item.company_id];
                                const currentPrice = priceInfo ? priceInfo.price : 0;
                                const openPrice = priceInfo ? priceInfo.open : 0;
                                const priceDiff = currentPrice - openPrice;
                                const diffPct = openPrice > 0 ? (priceDiff / openPrice) * 100 : 0;

                                return (
                                    <tr key={item.id}>
                                        <td style={{ textAlign: "left", paddingLeft: "15px", fontWeight: "600" }}>
                                            {comp ? comp.symbol : `ID: ${item.company_id}`}
                                        </td>
                                        <td style={{ textAlign: "left" }}>{comp ? comp.company_name : "Unknown"}</td>
                                        <td style={{ fontWeight: "600" }}>
                                            {currentPrice > 0 ? `₹ ${currentPrice.toFixed(2)}` : "Loading..."}
                                        </td>
                                        <td>
                                            {currentPrice > 0 ? (
                                                <span style={{
                                                    padding: "4px 8px",
                                                    borderRadius: "4px",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                    backgroundColor: priceDiff >= 0 ? "#dcfce7" : "#fee2e2",
                                                    color: priceDiff >= 0 ? "#15803d" : "#b91c1c"
                                                }}>
                                                    {priceDiff >= 0 ? "+" : ""}{priceDiff.toFixed(2)} ({priceDiff >= 0 ? "+" : ""}{diffPct.toFixed(2)}%)
                                                </span>
                                            ) : (
                                                <span style={{ color: "#64748b" }}>N/A</span>
                                            )}
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                                                {comp && (
                                                    <Link to={`/stocks/${comp.symbol}`}>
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
                                                )}
                                                <button
                                                    onClick={() => removeStock(item.company_id)}
                                                    style={{
                                                        padding: "6px 12px",
                                                        backgroundColor: "#dc2626",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "4px",
                                                        cursor: "pointer"
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default Watchlist;