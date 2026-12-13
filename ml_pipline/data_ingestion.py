# ==================================================================
#  Project Name : Stock Market Analysis System
#  ML Pipeline  : data_ingestion.py
# ==================================================================

import os
import pandas as pd

def ingest_stock_data(filepath="data/sample_stocks.csv"):
    """
    Simulate loading Kaggle or local repository dataset files.
    """
    print(f"[INGEST] Reading raw stock price datasets from: {filepath}...")
    if not os.path.exists(filepath):
        # If absolute path or local relative path issues occur, fall back
        parent_path = os.path.join("..", filepath)
        if os.path.exists(parent_path):
            filepath = parent_path
        else:
            raise FileNotFoundError(f"Source file {filepath} not found.")

    df = pd.read_csv(filepath)
    print(f"[INGEST] Loaded {len(df)} price history rows successfully.")
    return df

if __name__ == "__main__":
    df = ingest_stock_data()
    print(df.head())
