# Day 2 - Data Preprocessing, Feature Engineering & Model Training

## Project

**AI-Based Smart Land Price Prediction System**

---

# Objective

The objective of Day 2 was to transform the raw land dataset into a machine-learning-ready format, train multiple regression models, evaluate their performance, identify the most influential factors affecting land prices, and select the best model for deployment.

---

# Dataset Information

## Dataset Name

UP_LandPrice_Dataset_v2.csv

## Dataset Size

* Records: 1600
* Features: 23

## Target Variable

```text
Total_Price_INR
```

This is the value the model will predict.

---

# Dataset Features

### Categorical Features

* District
* State
* Area_Type
* Land_Type
* Zone_Type
* Road_Connectivity
* Soil_Type
* Irrigation_Type
* Legal_Status
* Flood_Risk

### Numerical Features

* Area_SqFt
* Distance_From_City_Center_km
* Distance_From_Highway_km
* Water_Supply_Score
* Electricity_Score
* Nearest_School_km
* Nearest_Hospital_km
* Nearest_Market_km
* Num_Owners
* Development_Index
* Year
* Price_Per_SqFt_INR
* Total_Price_INR

---

# Exploratory Data Analysis (EDA)

The dataset was explored before training any machine learning models.

The following operations were performed:

```python
df.shape
df.head()
df.info()
df.isnull().sum()
df.duplicated().sum()
df.describe()
```

## Purpose of EDA

EDA helps in:

* Understanding dataset structure
* Identifying missing values
* Detecting duplicate records
* Understanding data types
* Studying feature distributions
* Finding possible data quality issues

---

# Observations

## Dataset Shape

```text
1600 rows
23 columns
```

## Missing Values

```text
No missing values found
```

## Duplicate Records

```text
No duplicate records found
```

## Data Types

The dataset contained:

* Numerical Features
* Categorical Features

Since machine learning algorithms work only with numerical data, categorical features required encoding.

---

# Feature Selection

## Target Variable

```python
y = df["Total_Price_INR"]
```

## Input Features

All remaining columns except:

```text
Total_Price_INR
Price_Per_SqFt_INR
```

---

# Why Was Price_Per_SqFt_INR Removed?

Price_Per_SqFt_INR has a direct mathematical relationship with Total_Price_INR.

```text
Total Price ≈ Area × Price Per SqFt
```

Keeping this feature would introduce Data Leakage.

---

# What is Data Leakage?

Data leakage occurs when information related to the target variable is accidentally provided to the model during training.

Consequences:

* Artificially high accuracy
* Poor real-world performance
* Unreliable predictions

To prevent this issue:

```python
X = df.drop(
    ["Total_Price_INR", "Price_Per_SqFt_INR"],
    axis=1
)
```

was used.

---

# Feature Encoding

## Problem

Machine learning models cannot understand text values such as:

```text
Meerut
Urban
Commercial
Government Lease
```

These values must be converted into numerical format.

---

# Solution

One-Hot Encoding was applied.

```python
X = pd.get_dummies(
    X,
    drop_first=True
)
```

---

# Why One-Hot Encoding?

Example:

Before:

```text
Area_Type
---------
Urban
Rural
Semi-Urban
```

After:

```text
Area_Type_Rural
Area_Type_SemiUrban
```

Values become:

```text
0 or 1
```

which can be processed by machine learning algorithms.

---

# Why drop_first=True?

This removes redundant columns and helps avoid multicollinearity.

Benefits:

* Reduced dimensionality
* Faster training
* Better model stability

---

# Train-Test Split

Dataset was divided into:

```text
Training Data = 80%
Testing Data = 20%
```

Code Used:

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)
```

---

# Why Train-Test Split?

Training data is used to teach the model.

Testing data is used to evaluate the model on unseen examples.

This helps estimate how the model will perform in real-world situations.

---

# Model 1 - Linear Regression

## Algorithm

```python
from sklearn.linear_model import LinearRegression
```

## Training

```python
lr = LinearRegression()
lr.fit(X_train, y_train)
```

## Evaluation

```python
pred_lr = lr.predict(X_test)
```

## Performance

```text
R² Score = 0.496
```

---

# Interpretation

Linear Regression was able to explain approximately:

```text
49.6%
```

of the variation in land prices.

Although useful as a baseline model, it struggled to capture complex nonlinear relationships within the dataset.

---

# Model 2 - Random Forest Regressor

## Algorithm

```python
from sklearn.ensemble import RandomForestRegressor
```

## Training

```python
rf = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)

rf.fit(X_train, y_train)
```

## Evaluation

```python
pred_rf = rf.predict(X_test)
```

## Performance

```text
R² Score = 0.680
```

---

# Interpretation

Random Forest significantly improved performance compared to Linear Regression.

The model was able to capture nonlinear relationships between:

* Area
* Location
* Infrastructure
* Connectivity
* Development Indicators

and land prices.

---

# Model 3 - XGBoost Regressor

## Algorithm

```python
from xgboost import XGBRegressor
```

## Training

```python
xgb = XGBRegressor(
    n_estimators=100,
    learning_rate=0.1,
    max_depth=6,
    random_state=42
)

xgb.fit(X_train, y_train)
```

## Evaluation

```python
pred_xgb = xgb.predict(X_test)
```

## Performance

```text
R² Score = 0.719
```

---

# Interpretation

XGBoost achieved the highest performance among all tested models.

The boosting mechanism enabled the model to learn from mistakes made by previous decision trees, resulting in stronger predictive capability.

---

# Model Performance Comparison

| Model             | R² Score |
| ----------------- | -------: |
| Linear Regression |    0.496 |
| Random Forest     |    0.680 |
| XGBoost           |    0.719 |

---

# Best Performing Model

🏆 XGBoost Regressor

Reason:

* Highest R² Score
* Better generalization
* Better handling of complex feature interactions

---

# Feature Importance Analysis

Feature importance was extracted from the Random Forest model.

## Top Influential Features

1. Area_SqFt
2. State_Delhi
3. Distance_From_City_Center_km
4. Nearest_School_km
5. Development_Index
6. Land_Type_Commercial
7. Electricity_Score
8. Nearest_Market_km
9. Water_Supply_Score
10. Distance_From_Highway_km

---

# Key Insights

The analysis revealed that land prices are primarily influenced by:

* Land Area
* Geographic Location
* Infrastructure Availability
* Connectivity
* Development Level
* Accessibility to Markets and Schools

---

# Model Persistence

The final selected model was saved using Joblib.

```python
import joblib

joblib.dump(
    xgb,
    "best_land_price_model.pkl"
)
```

Generated File:

```text
best_land_price_model.pkl
```

---

# Challenges Faced

* Initial dataset was too small (5 records).
* Multiple categorical features required encoding.
* Data leakage had to be identified and prevented.
* Different algorithms produced significantly different results.
* Model selection required performance comparison.

---

# Learning Outcomes

The following machine learning concepts were learned and implemented:

* Exploratory Data Analysis (EDA)
* Feature Selection
* Data Leakage Prevention
* One-Hot Encoding
* Train-Test Split
* Linear Regression
* Random Forest Regression
* XGBoost Regression
* R² Evaluation Metric
* Feature Importance Analysis
* Model Persistence using Joblib

---

# Files Generated

```text
model_training.ipynb
best_land_price_model.pkl
day2_notes.md
```

---

# Next Steps (Day 3)

* Build Flask API
* Load trained XGBoost model
* Create prediction endpoint
* Test API using Postman
* Connect ML model with backend
* Prepare for frontend integration

---

# Conclusion

Day 2 successfully transformed a raw land price dataset into a production-ready machine learning pipeline. Three regression models were trained and evaluated, with XGBoost emerging as the best-performing model. The trained model has been saved and is ready to be integrated into the backend API during the next phase of development.
