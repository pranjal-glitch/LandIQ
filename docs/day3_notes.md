# Day 3 - Flask API Development, Model Integration & Postman Testing

## Project

**AI-Based Smart Land Price Prediction System**

---

# Objective

The objective of Day 3 was to transform the trained machine learning model into a real-world application by exposing it through a REST API.

Until Day 2, the model could only be used inside a Jupyter Notebook. The goal of Day 3 was to make the model accessible through HTTP requests so that it could later be integrated with a frontend application, mobile app, or other services.

---

# Why Flask?

A machine learning model trained inside a notebook cannot directly interact with users.

Example:

```text
User
 ↓
Notebook
```

This architecture is not practical.

Instead, we need:

```text
User
 ↓
Frontend
 ↓
API
 ↓
Machine Learning Model
```

Flask was selected because:

* Lightweight
* Easy to learn
* Widely used for ML deployment
* Integrates well with Python models
* Supports REST APIs

---

# Project Architecture After Day 3

```text
Client (Postman)
        ↓
Flask API
        ↓
XGBoost Model
        ↓
Prediction Response
```

Future architecture:

```text
Frontend
        ↓
Node.js Backend
        ↓
Flask ML API
        ↓
XGBoost Model
```

---

# Files Created

Inside:

```text
ml-model/
```

the following files were prepared:

```text
app.py
best_land_price_model.pkl
model_columns.pkl
model_training.ipynb
old_streamlit_app.py
```

---

# Understanding Each File

## app.py

Responsible for:

* Creating Flask server
* Defining API endpoints
* Loading ML model
* Returning predictions

---

## best_land_price_model.pkl

Contains:

```text
Trained XGBoost Model
```

Purpose:

Avoid retraining the model every time the API starts.

---

## model_columns.pkl

Contains:

```text
Encoded training column names
```

Purpose:

Maintain the exact feature structure used during model training.

---

## old_streamlit_app.py

Preserved from the internship project.

Purpose:

Maintain Version 1 of the project for comparison and reference.

---

# Flask Application Development

## Initial Flask Setup

Created:

```python
from flask import Flask

app = Flask(__name__)
```

---

# What Does Flask(**name**) Do?

Creates a Flask application instance.

Think of it as:

```text
Starting a web server
```

This object becomes responsible for handling incoming requests.

---

# Route Creation

Created:

```python
@app.route("/")
def home():
    return "Land Price Prediction API Running"
```

---

# Purpose

Provides a simple endpoint to verify that the API server is running successfully.

---

# Test Route

Created:

```python
@app.route("/test")
def test():
    return "API Working"
```

---

# Purpose

Acts as a health check endpoint.

Used to confirm that routing is functioning correctly.

---

# Flask Server Execution

Used:

```python
if __name__ == "__main__":
    app.run(debug=True)
```

---

# Why debug=True?

Benefits:

* Automatic restart on file changes
* Better error messages
* Faster development

---

# Problem 1 - Flask Module Not Found

## Error

```text
ModuleNotFoundError:
No module named 'flask'
```

---

# Cause

Flask package was not installed inside the virtual environment.

Python could not locate the required library.

---

# Solution

Installed Flask:

```bash
pip install flask
```

Verification:

```bash
pip show flask
```

After installation the application started successfully.

---

# Learning Outcome

Python packages must be installed inside the active virtual environment.

---

# Model Integration

The trained XGBoost model was loaded into Flask.

Code:

```python
model = joblib.load(
    "best_land_price_model.pkl"
)
```

---

# Why Use Joblib?

Joblib allows machine learning models to be:

```text
Saved
Reloaded
Reused
```

without retraining.

Benefits:

* Faster startup
* Efficient deployment
* Production readiness

---

# Problem 2 - xgb Not Defined

## Error

```text
NameError:
xgb is not defined
```

---

# Cause

The notebook kernel had been restarted.

Variables stored in memory were lost.

The trained model object no longer existed.

---

# Solution

Re-trained the XGBoost model:

```python
xgb.fit(X_train, y_train)
```

Saved again:

```python
joblib.dump(
    xgb,
    "best_land_price_model.pkl"
)
```

---

# Learning Outcome

Machine learning model objects exist only in RAM.

After restarting the notebook:

```text
Variables disappear
```

Saved model files remain available permanently.

---

# Problem 3 - Model File Not Found

## Error

```text
FileNotFoundError:
best_land_price_model.pkl
```

---

# Cause

The application was executed from:

```text
C:\Land prjct
```

while the model file existed inside:

```text
C:\Land prjct\ml-model
```

Flask searched the wrong location.

---

# Solution

Implemented dynamic path handling.

Code:

```python
BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)
```

Model loading:

```python
model = joblib.load(
    os.path.join(
        BASE_DIR,
        "best_land_price_model.pkl"
    )
)
```

---

# Why This Is Better

Benefits:

* Platform independent
* Works from any directory
* Professional deployment practice

---

# Learning Outcome

Hardcoded paths should be avoided.

Dynamic path handling improves portability and maintainability.

---

# Model Columns Preservation

Saved training columns:

```python
joblib.dump(
    X.columns.tolist(),
    "model_columns.pkl"
)
```

---

# Why Was This Necessary?

During training:

```python
pd.get_dummies()
```

generated many encoded columns.

The prediction API must maintain:

```text
Same Column Names
Same Column Order
```

Otherwise predictions become invalid.

---

# Prediction Endpoint Development

Created:

```python
@app.route("/predict",
           methods=["POST"])
```

---

# Why POST?

Prediction requires sending data.

Example:

```json
{
    "Area_SqFt": 5000
}
```

GET requests are unsuitable for complex data submission.

---

# Request Flow

```text
Client
 ↓
JSON Request
 ↓
Flask API
 ↓
DataFrame Creation
 ↓
XGBoost Prediction
 ↓
JSON Response
```

---

# Input Data Handling

Received:

```python
data = request.json
```

---

# Purpose

Converts incoming JSON into a Python dictionary.

Example:

```json
{
    "Area_SqFt": 5000
}
```

becomes:

```python
{
    "Area_SqFt": 5000
}
```

---

# DataFrame Generation

Created:

```python
input_df = pd.DataFrame(
    columns=model_columns
)
```

Purpose:

Generate the exact feature structure used during training.

---

# Feature Population

Loop:

```python
for key, value in data.items():
```

Purpose:

Insert user-supplied values into the correct columns.

---

# Prediction Generation

Code:

```python
prediction = model.predict(
    input_df
)[0]
```

---

# Output Response

Returned:

```python
return jsonify({
    "predicted_price":
    float(prediction)
})
```

Example:

```json
{
    "predicted_price":
    24092208.0
}
```

---

# Postman Testing

Tool Used:

```text
Postman
```

---

# Request

Method:

```text
POST
```

URL:

```text
http://127.0.0.1:5000/predict
```

Body:

```json
{
    "Area_SqFt": 5000,
    "Development_Index": 8,
    "Water_Supply_Score": 7,
    "Electricity_Score": 8,
    "Nearest_School_km": 2
}
```

---

# Response

```json
{
    "predicted_price":
    24092208.0
}
```

Status:

```text
200 OK
```

---

# Significance of This Achievement

This was the first successful end-to-end prediction pipeline.

Flow:

```text
User Input
 ↓
HTTP Request
 ↓
Flask API
 ↓
XGBoost Model
 ↓
Prediction
 ↓
JSON Response
```

The machine learning model was successfully transformed into a deployable service.

---

# Current Limitations

The API currently handles:

```text
Numerical Features
```

efficiently.

However categorical values such as:

```text
District
State
Land_Type
Area_Type
```

are not yet automatically encoded.

This will be addressed in Day 4.

---

# Learning Outcomes

The following concepts were learned:

* Flask Fundamentals
* API Development
* REST Architecture
* GET Requests
* POST Requests
* JSON Handling
* Joblib Model Loading
* Dynamic Path Handling
* Error Debugging
* Postman Testing
* Model Deployment Fundamentals
* Production-Oriented Project Structure

---

# Day 3 Achievements

✅ Flask Installed

✅ Flask Application Created

✅ Routes Created

✅ Model Loaded Successfully

✅ Dynamic Path Handling Implemented

✅ Model Columns Saved

✅ Prediction Endpoint Developed

✅ Postman Integration Completed

✅ First End-to-End Prediction Generated

---

# Next Steps (Day 4)

* Automatic categorical feature encoding
* Improved API validation
* Better prediction response formatting
* Frontend integration
* User input form development
* Real-time prediction interface

---

# Conclusion

Day 3 successfully transformed the trained XGBoost model into a functional machine learning API. The application can now accept external requests, process user inputs, perform land price prediction, and return results in JSON format. This marks the transition from model development to deployment and establishes the foundation for frontend integration and production-ready development in future phases.
