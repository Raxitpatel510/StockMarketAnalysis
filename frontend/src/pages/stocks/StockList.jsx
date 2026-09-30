/*
==================================================================
 Project Name : Stock Market Analysis System
 Frontend     : React + Vite
 File Name    : StockList.jsx
==================================================================
*/

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-toastify";

// Levenshtein distance spelling corrector
function getLevenshteinDistance(a, b) {
    const matrix = [];
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    matrix[i][j - 1] + 1,     // insertion
                    matrix[i - 1][j] + 1      // deletion
                );
            }
        }
    }
    return matrix[b.length][a.length];
}

function StockList() {
    const navigate = useNavigate();

    const [companies, setCompanies] = useState([]);
    const [prices, setPrices] = useState({});
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStocksData = async () => {
            try {
                setLoading(true);
                const response = await api.get("/stocks/company");
                const companiesList = response.data || [];
                setCompanies(companiesList);

                // Fetch latest stock prices for all companies in parallel
                const pricePromises = companiesList.map(async (company) => {
                    try {
                        const priceRes = await api.get(`/stocks/latest/${company.id}`);
                        return {
                            companyId: company.id,
                            price: priceRes.data.close_price,
                            open: priceRes.data.open_price,
                            trading_date: priceRes.data.trading_date
                        };
                    } catch (e) {
                        console.error(`Failed to fetch price for company ID ${company.id}`, e);
                        return { companyId: company.id, price: null };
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
                console.error("Failed to load stock list", error);
                toast.error("Failed to fetch companies list.");
            } finally {
                setLoading(false);
            }
        };

        fetchStocksData();
    }, []);

    // Filter list by simple includes match
    const filteredCompanies = companies.filter(
        (c) =>
            c.symbol.toLowerCase().includes(search.toLowerCase()) ||
            c.company_name.toLowerCase().includes(search.toLowerCase()) ||
            (c.sector && c.sector.toLowerCase().includes(search.toLowerCase()))
    );

    // Fuzzy Match Spelling Suggestion Finder (best match)
    const getFuzzySuggestion = () => {
        if (search.trim() === "" || filteredCompanies.length > 0) return null;
        
        let bestMatch = null;
        let lowestDistance = 999;
        
        companies.forEach((company) => {
            const query = search.toLowerCase();
            const symbolDist = getLevenshteinDistance(query, company.symbol.toLowerCase());
            const nameDist = getLevenshteinDistance(query, company.company_name.toLowerCase());
            const minCompanyDist = Math.min(symbolDist, nameDist);
            
            if (minCompanyDist < lowestDistance) {
                lowestDistance = minCompanyDist;
                bestMatch = company;
            }
        });

        if (lowestDistance <= 4 && bestMatch) {
            return bestMatch;
        }
        return null;
    };

    // Fuzzy list suggestions to display inside the table
    const getFuzzySuggestionsList = () => {
        if (search.trim() === "") return [];
        const matches = companies.map((c) => {
            const query = search.toLowerCase();
            const symbolDist = getLevenshteinDistance(query, c.symbol.toLowerCase());
            const nameDist = getLevenshteinDistance(query, c.company_name.toLowerCase());
            return { company: c, dist: Math.min(symbolDist, nameDist) };
        });
        return matches
            .filter((item) => item.dist <= 5)
            .sort((a, b) => a.dist - b.dist)
            .map((item) => item.company)
            .slice(0, 3);
    };

    const fuzzySuggestion = getFuzzySuggestion();
    const fuzzySuggestionsList = filteredCompanies.length === 0 ? getFuzzySuggestionsList() : [];

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && search.trim() !== "") {
            const match = filteredCompanies[0] || fuzzySuggestion;
            if (match) {
                navigate(`/stocks/${match.symbol}`);
            } else {
                navigate(`/stocks/${search.toUpperCase().trim()}`);
            }
        }
    };

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <h2>Loading Stock Market Data...</h2>
            </div>
        );
    }

    const hasExactMatches = filteredCompanies.length > 0;
    const hasFuzzySuggestions = fuzzySuggestionsList.length > 0;
    const displayedCompanies = hasExactMatches ? filteredCompanies : fuzzySuggestionsList;

    return (
        <div className="stocks-page">
            <div className="page-header">
                <h1>Stocks Directory</h1>
                <p>Search, analyze, and invest in top Indian companies.</p>
            </div>

            {/* Search Input */}
            <input
                className="stock-search"
                type="text"
                placeholder="Search by Symbol, Name, or Sector (e.g. RELIANCE, TCS)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{
                    width: "100%",
                    padding: "14px",
                    margin: "20px 0 10px 0",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "16px",
                    background: "white"
                }}
            />

            {/* Spell Checker Suggestion Banner */}
            {fuzzySuggestion && (
                <div style={{
                    backgroundColor: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    borderRadius: "8px",
                    padding: "12px 18px",
                    marginBottom: "20px",
                    fontSize: "14px",
                    color: "#1e3a8a",
                    textAlign: "left"
                }}>
                    🔍 Did you mean: {" "}
                    <button 
                        onClick={() => {
                            setSearch(fuzzySuggestion.symbol);
                        }}
                        style={{
                            background: "none",
                            border: "none",
                            color: "#2563eb",
                            fontWeight: "700",
                            cursor: "pointer",
                            textDecoration: "underline",
                            padding: "0"
                        }}
                    >
                        {fuzzySuggestion.symbol} ({fuzzySuggestion.company_name})
                    </button>
                    ? Click to correct query spelling.
                </div>
            )}

            {/* Companies List Table */}
            <div className="dashboard-box">
                {!hasExactMatches && hasFuzzySuggestions && (
                    <div style={{
                        padding: "10px 14px",
                        backgroundColor: "#fffbeb",
                        borderLeft: "4px solid #f59e0b",
                        borderRadius: "4px",
                        marginBottom: "15px",
                        fontSize: "13.5px",
                        color: "#b45309",
                        fontWeight: "600",
                        textAlign: "left"
                    }}>
                        ⚠️ No exact stock matches found. Suggesting close company names matching your search:
                    </div>
                )}

                {displayedCompanies.length > 0 ? (
                    <table className="stock-table">
                        <thead>
                            <tr style={{ background: "#2563eb" }}>
                                <th style={{ textAlign: "left", paddingLeft: "15px" }}>Symbol</th>
                                <th style={{ textAlign: "left" }}>Company</th>
                                <th style={{ textAlign: "left" }}>Sector</th>
                                <th>Close Price</th>
                                <th>Daily Performance</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedCompanies.map((company) => {
                                const priceData = prices[company.id];
                                const currentPrice = priceData ? priceData.price : 0;
                                const openPrice = priceData ? priceData.open : 0;
                                const priceDiff = currentPrice - openPrice;
                                const diffPct = openPrice > 0 ? (priceDiff / openPrice) * 100 : 0;
                                
                                return (
                                    <tr key={company.id}>
                                        <td style={{ textAlign: "left", paddingLeft: "15px", fontWeight: "600", color: "#1e293b" }}>
                                            {company.symbol}
                                        </td>
                                        <td style={{ textAlign: "left" }}>{company.company_name}</td>
                                        <td style={{ textAlign: "left", color: "#64748b" }}>{company.sector}</td>
                                        <td style={{ fontWeight: "600" }}>
                                            {currentPrice > 0 ? `₹ ${currentPrice.toFixed(2)}` : "Loading..."}
                                        </td>
                                        <td>
                                            {currentPrice > 0 ? (
                                                <span style={{
                                                    padding: "4px 8px",
                                                    borderRadius: "4px",
                                                    fontSize: "13px",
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
                                            <Link to={`/stocks/${company.symbol}`}>
                                                <button style={{
                                                    padding: "8px 18px",
                                                    backgroundColor: "#2563eb",
                                                    color: "white",
                                                    borderRadius: "6px",
                                                    fontWeight: "500",
                                                    border: "none",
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
                ) : (
                    <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                        <p>No seeded companies match your search.</p>
                        {search.trim() !== "" && (
                            <div style={{ marginTop: "15px" }}>
                                <span style={{ marginRight: "10px" }}>Analyze or predict {search.toUpperCase()} via Yahoo Live feeds?</span>
                                <button 
                                    onClick={() => navigate(`/stocks/${search.toUpperCase().trim()}`)}
                                    style={{
                                        padding: "8px 16px",
                                        backgroundColor: "#10b981",
                                        color: "white",
                                        borderRadius: "6px",
                                        fontWeight: "600",
                                        border: "none",
                                        cursor: "pointer"
                                    }}
                                >
                                    Analyze {search.toUpperCase()}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default StockList;