from flask import Flask, request, jsonify
import joblib
import pandas as pd
import os
import json

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# --------------------------------------------------
# Load Model
# --------------------------------------------------

try:
    model = joblib.load(
        os.path.join(BASE_DIR, "best_land_price_model.pkl")
    )
    print("✅ Model loaded successfully")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    exit(1)

# --------------------------------------------------
# Load Training Columns
# --------------------------------------------------

try:
    model_columns = joblib.load(
        os.path.join(BASE_DIR, "model_columns.pkl")
    )
    print("✅ Model columns loaded successfully")
except Exception as e:
    print(f"❌ Error loading model columns: {e}")
    exit(1)

# --------------------------------------------------
# Load Categories
# --------------------------------------------------

try:
    with open(os.path.join(BASE_DIR, "categories.json"), "r") as f:
        categories = json.load(f)
    print("✅ Categories loaded successfully")
except Exception as e:
    print(f"❌ Error loading categories: {e}")
    exit(1)

# --------------------------------------------------
# Home Route
# --------------------------------------------------

@app.route("/")
def home():
    return "Land Price Prediction API Running"

# --------------------------------------------------
# Test Route
# --------------------------------------------------

@app.route("/test")
def test():
    return "API Working"

# --------------------------------------------------
# Categories Route
# --------------------------------------------------

@app.route("/categories")
def get_categories():
    return jsonify(categories)

# --------------------------------------------------
# Predict Route
# --------------------------------------------------

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json

        if not data:
            return jsonify({"error": "No JSON data received"}), 400

        input_df = pd.DataFrame(columns=model_columns)
        input_df.loc[0] = 0

        # Numerical Features
        numerical_features = [
            "Area_SqFt",
            "Distance_From_City_Center_km",
            "Distance_From_Highway_km",
            "Water_Supply_Score",
            "Electricity_Score",
            "Nearest_School_km",
            "Nearest_Hospital_km",
            "Nearest_Market_km",
            "Num_Owners",
            "Development_Index",
            "Year"
        ]

        for feature in numerical_features:
            if feature in data:
                input_df.at[0, feature] = data[feature]

        # Categorical Features
        categorical_features = [
            "District",
            "State",
            "Area_Type",
            "Land_Type",
            "Zone_Type",
            "Road_Connectivity",
            "Soil_Type",
            "Irrigation_Type",
            "Legal_Status",
            "Flood_Risk"
        ]

        for feature in categorical_features:
            if feature in data:
                column_name = f"{feature}_{data[feature]}"
                if column_name in input_df.columns:
                    input_df.at[0, column_name] = 1

        prediction = model.predict(input_df)[0]

        return jsonify({
            "predicted_price_inr":   round(float(prediction), 2),
            "predicted_price_lakh":  round(float(prediction) / 100000, 2),
            "predicted_price_crore": round(float(prediction) / 10000000, 2)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --------------------------------------------------
# ✅ THIS WAS MISSING — Entry Point
# --------------------------------------------------

if __name__ == "__main__":
    print("🚀 Starting Land Price Prediction API...")
    app.run(debug=True, host="0.0.0.0", port=5000)