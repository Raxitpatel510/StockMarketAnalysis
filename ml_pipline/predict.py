# ==================================================================
#  Project Name : Stock Market Analysis System
#  ML Pipeline  : predict.py
# ==================================================================

import pickle
import pandas as pd

def predict_tomorrow_close(clean_df, model_path="ml_pipline/stock_model.pkl"):
    """
    Loads saved model pickler checkpoint and predicts tomorrow's closing price
    referencing the latest indicator vector.
    """
    print(f"[PREDICT] Loading checkpointer binary from: {model_path}...")
    with open(model_path, "rb") as f:
        model = pickle.load(f)
        
    feature_cols = [
        'Lag_1', 'Lag_2', 'Lag_3', 'Lag_4', 'Lag_5',
        'SMA_5', 'SMA_10', 'EMA_5', 'EMA_20',
        'RSI', 'MACD', 'MACD_Signal', 'Volatility'
    ]
    
    # Extract the absolute latest day features from the cleaned DataFrame
    latest_row = clean_df.iloc[-1]
    
    latest_features = {}
    for col in feature_cols:
        latest_features[col] = float(latest_row[col])
        
    X_pred = pd.DataFrame([latest_features])[feature_cols]
    prediction = float(model.predict(X_pred)[0])
    
    latest_close = float(clean_df['Close'].iloc[-1])
    change_pct = ((prediction - latest_close) / latest_close) * 100
    
    print("\n" + "="*50)
    print("AI PRICE FORECAST RESULTS FOR NEXT TRADING DAY:")
    print(f"  * Latest Closing price: Rs {latest_close:.2f}")
    print(f"  * Forecasted price    : Rs {prediction:.2f}")
    print(f"  * Projected change    : {change_pct:+.2f}%")
    print(f"  * Recommended action  : {'BUY' if change_pct > 0.8 else 'SELL' if change_pct < -0.8 else 'HOLD'}")
    print("="*50 + "\n")
    return prediction

if __name__ == "__main__":
    from data_ingestion import ingest_stock_data
    from data_cleaning import clean_and_prepare_features
    raw_df = ingest_stock_data()
    clean_df = clean_and_prepare_features(raw_df)
    predict_tomorrow_close(clean_df)
