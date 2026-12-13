# ==================================================================
#  Project Name : Stock Market Analysis System
#  ML Pipeline  : run_pipeline.py
# ==================================================================

import sys
import os

# Ensure script path matches parent project paths
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from data_ingestion import ingest_stock_data
from data_cleaning import clean_and_prepare_features
from train import train_forecasting_model
from predict import predict_tomorrow_close

def execute_pipeline():
    """
    Main pipeline entrypoint runner.
    """
    print("\n[STARTING] Executing Stock Forecasting ML Pipeline...")
    
    # 1. Ingestion
    raw_df = ingest_stock_data("data/sample_stocks.csv")
    
    # 2. Cleaning & Feature Engineering
    clean_df = clean_and_prepare_features(raw_df)
    
    # 3. Model Training
    train_forecasting_model(clean_df, "ml_pipline/stock_model.pkl")
    
    # 4. Predict
    predict_tomorrow_close(clean_df, "ml_pipline/stock_model.pkl")
    
    print("[SUCCESS] Pipeline execution completed successfully!\n")

if __name__ == "__main__":
    execute_pipeline()
