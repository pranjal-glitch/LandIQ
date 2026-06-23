from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import os
import json

app = Flask(__name__)
CORS(app)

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

    categories_file = os.path.join(
        BASE_DIR,
        "categories.json"
    )

    print("Reading categories from:")
    print(categories_file)

    with open(categories_file, "r") as f:
        categories = json.load(f)

    print("✅ Categories loaded successfully")

    if "Irrigation_Type" in categories:
        print("\nIrrigation Types:")
        print(categories["Irrigation_Type"])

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
            return jsonify({
                "error": "No JSON data received"
            }), 400

        # ------------------------------------------
        # Create Input DataFrame
        # ------------------------------------------

        input_df = pd.DataFrame(
            columns=model_columns
        )

        # FIX: use 0.0 (float) instead of 0 (int) so every column
        # starts as float64. Without this, any decimal value sent
        # in the request (e.g. Area_SqFt = 1500.5) crashes with
        # "TypeError: Invalid value '...' for dtype 'int64'"
        input_df.loc[0] = 0.0

        # ------------------------------------------
        # Default Values
        # ------------------------------------------

        defaults = {
            "Distance_From_City_Center_km": 10,
            "Distance_From_Highway_km": 3,
            "Water_Supply_Score": 8,
            "Electricity_Score": 8,
            "Nearest_School_km": 2,
            "Nearest_Hospital_km": 3,
            "Nearest_Market_km": 2,
            "Num_Owners": 1,
            "Year": 2024
        }

        for feature, value in defaults.items():

            if feature in input_df.columns:

                input_df.at[0, feature] = value

        # ------------------------------------------
        # Numerical Features
        # ------------------------------------------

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

        # ------------------------------------------
        # Categorical Features
        # ------------------------------------------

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

        # ------------------------------------------
        # Debug Print
        # ------------------------------------------

        print("\n========================")
        print("INPUT TO MODEL")
        print("========================")

        for col in input_df.columns:

            if input_df[col].iloc[0] != 0:

                print(
                    f"{col} = {input_df[col].iloc[0]}"
                )

        # ------------------------------------------
        # Prediction
        # ------------------------------------------

        prediction = float(
            model.predict(input_df)[0]
        )

        # Prevent impossible negative prices

        prediction = max(
            prediction,
            100000
        )

        print("\nPREDICTION =", prediction)

        # ------------------------------------------
        # Response
        # ------------------------------------------

        lower_price = prediction * 0.90
        upper_price = prediction * 1.10

        return jsonify({
          "predicted_price_inr": round(float(prediction), 2),
           "predicted_price_lakh": round(float(prediction) / 100000, 2),
           "predicted_price_crore": round(float(prediction) / 10000000, 2),

           "lower_price": round(float(lower_price), 2),
           "upper_price": round(float(upper_price), 2)
         })

    except Exception as e:

        print("\nERROR OCCURRED")
        print(str(e))

        # FIX: this was previously outside the except block, so it
        # referenced "e" after Python had already deleted it,
        # causing a NameError instead of a proper JSON error response.
        return jsonify({
            "error": str(e)
        }), 500

# --------------------------------------------------
# Run App
# --------------------------------------------------

if __name__ == "__main__":

    print("🚀 Starting Land Price Prediction API...")

    app.run(
        debug=True,
        host="0.0.0.0",
        port=5000
    )