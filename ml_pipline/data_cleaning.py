# ==================================================================
#  Project Name : Stock Market Analysis System
#  ML Pipeline  : data_cleaning.py
# ==================================================================

import pandas as pd
import numpy as np

def calculate_rsi(series, period=14):
    """
    Calculate the Relative Strength Index (RSI).
    """
    delta = series.diff()
    gain = (delta.where(delta > 0, 0)).copy()
    loss = (-delta.where(delta < 0, 0)).copy()
    
    # Use exponential rolling average for smoother RSI
    avg_gain = gain.ewm(com=period - 1, adjust=False).mean()
    avg_loss = loss.ewm(com=period - 1, adjust=False).mean()
    
    rs = avg_gain / (avg_loss + 1e-9)
    rsi = 100 - (100 / (1 + rs))
    return rsi

def calculate_macd(series):
    """
    Calculate MACD Line and Signal Line.
    """
    ema_12 = series.ewm(span=12, adjust=False).mean()
    ema_26 = series.ewm(span=26, adjust=False).mean()
    macd_line = ema_12 - ema_26
    signal_line = macd_line.ewm(span=9, adjust=False).mean()
    return macd_line, signal_line

def clean_and_prepare_features(df):
    """
    Cleans stock price columns, checks for missing data,
    and builds Lag, SMA, EMA, RSI, MACD, and Volatility indicators.
    """
    print("[CLEANING] Formatting date formats and handling missing values...")
    
    # 1. Ensure sorted dates
    df['Date'] = pd.to_datetime(df['Date'])
    df = df.sort_values(by='Date').reset_index(drop=True)
    
    # 2. Check for null values and fill (impute)
    if df.isnull().values.any():
        print("[CLEANING] Null values detected. Imputing values via forward fill...")
        df = df.ffill().bfill()
    else:
        print("[CLEANING] No null rows found in dataset.")

    # 3. Create target close price column (shifted -1)
    df['Target'] = df['Close'].shift(-1)
    
    # 4. Feature Engineering: Lags 1-5
    for i in range(1, 6):
        df[f'Lag_{i}'] = df['Close'].shift(i)
        
    # 5. Feature Engineering: Moving Averages (SMA & EMA)
    df['SMA_5'] = df['Close'].rolling(5).mean()
    df['SMA_10'] = df['Close'].rolling(10).mean()
    df['EMA_5'] = df['Close'].ewm(span=5, adjust=False).mean()
    df['EMA_20'] = df['Close'].ewm(span=20, adjust=False).mean()
    
    # 6. Technical Indicators: RSI & MACD
    df['RSI'] = calculate_rsi(df['Close'], period=14)
    df['MACD'], df['MACD_Signal'] = calculate_macd(df['Close'])
    
    # 7. Volatility: Rolling standard deviation of daily percent returns
    df['Volatility'] = df['Close'].pct_change().rolling(window=10).std()
    
    # Drop rows containing NaNs created by shifts and rolling computations
    clean_df = df.dropna().copy()
    print(f"[CLEANING] Feature engineering complete. Features: Lag_1-5, SMA, EMA, RSI, MACD, Volatility.")
    print(f"[CLEANING] Remaining clean training rows: {len(clean_df)}")
    return clean_df

if __name__ == "__main__":
    from data_ingestion import ingest_stock_data
    raw_df = ingest_stock_data()
    clean_df = clean_and_prepare_features(raw_df)
