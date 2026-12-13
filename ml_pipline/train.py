# ==================================================================
#  Project Name : Stock Market Analysis System
#  ML Pipeline  : train.py
# ==================================================================

import pickle
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

def train_forecasting_model(clean_df, model_path="ml_pipline/stock_model.pkl"):
    """
    Fits RandomForestRegressor on clean stock indicators,
    calculates validation metrics, and serializes the estimator.
    """
    print("[TRAINING] Splitting dataset into training and evaluation sets...")
    
    # Advanced features vector
    feature_cols = [
        'Lag_1', 'Lag_2', 'Lag_3', 'Lag_4', 'Lag_5',
        'SMA_5', 'SMA_10', 'EMA_5', 'EMA_20',
        'RSI', 'MACD', 'MACD_Signal', 'Volatility'
    ]
    X = clean_df[feature_cols]
    y = clean_df['Target']
    
    # Train / Test split (sequential to preserve timeline)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    
    print(f"[TRAINING] Training rows: {len(X_train)} | Testing evaluation rows: {len(X_test)}")
    
    model = RandomForestRegressor(n_estimators=150, random_state=42, max_depth=12)
    model.fit(X_train, y_train)
    
    # Evaluate model
    y_pred = model.predict(X_test)
    mse = mean_squared_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print("[TRAINING] Evaluation Metrics:")
    print(f"  * Mean Squared Error (MSE): {mse:.4f}")
    print(f"  * R2 Score (Fit accuracy): {r2:.4f}")
    
    # Fit full model
    print("[TRAINING] Fitting model on full dataset...")
    model.fit(X, y)
    
    # Export serialized model
    with open(model_path, "wb") as f:
        pickle.dump(model, f)
        
    print(f"[SUCCESS] Trained model serialized and saved to: {model_path}")
    return model

if __name__ == "__main__":
    from data_ingestion import ingest_stock_data
    from data_cleaning import clean_and_prepare_features
    raw_df = ingest_stock_data()
    clean_df = clean_and_prepare_features(raw_df)
    train_forecasting_model(clean_df)
