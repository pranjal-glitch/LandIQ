# LandIQ – AI-Powered Land Valuation Platform

## Overview

LandIQ is a machine learning-based land valuation platform designed to estimate property prices using geographical, infrastructural, and land-specific attributes.

The system combines a Flask backend, machine learning model, interactive frontend, dynamic visualizations, and automated report generation to provide a complete land valuation experience.

The project was developed to demonstrate the practical application of Machine Learning, Web Development, Data Processing, and User Experience Design in the real estate domain.

---

## Features

### Smart Property Valuation

* Predicts land value using a trained machine learning model.
* Generates estimated market valuation in INR.

### Dynamic Location Selection

* District and State dropdowns are interconnected.
* Selecting a district automatically updates the state.
* Selecting a state filters available districts.

### Property Insights

* Generates insights based on:

  * Development Index
  * Flood Risk
  * Road Connectivity
  * Utilities
  * Area Type

### Confidence Assessment

* Classifies properties as:

  * High Confidence
  * Medium Confidence
  * Low Confidence

### Market Trend Visualization

* Displays a graphical trend representation using Chart.js.

### Interactive Location Map

* Visualizes property location using Leaflet and OpenStreetMap.

### PDF Report Generation

* Generates downloadable valuation reports containing:

  * Property Details
  * Estimated Value
  * Confidence Rating
  * Insights
  * Report Metadata

### Prediction History

* Stores previous predictions using browser localStorage.

### Light and Dark Theme

* User-selectable theme with persistent preference storage.

### Responsive Design

* Optimized for:

  * Desktop
  * Tablet
  * Mobile Devices

---

## Technology Stack

### Frontend

* HTML5
* CSS3
* JavaScript
* Chart.js
* Leaflet.js

### Backend

* Python
* Flask
* Flask-CORS

### Machine Learning

* Scikit-Learn
* Pandas
* NumPy
* Joblib

### Development Tools

* Visual Studio Code
* Git
* GitHub

---

## Project Structure

```text
LandIQ/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── ml-model/
│   ├── app.py
│   ├── model.pkl
│   ├── categories.json
│
├── dataset/
│
├── screenshots/
│
├── docs/
│
├── requirements.txt
├── README.md
└── .gitignore
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/your-username/LandIQ.git
```

### Move to Project Folder

```bash
cd LandIQ
```

### Create Virtual Environment

```bash
python -m venv venv
```

### Activate Environment

Windows:

```bash
venv\Scripts\activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Start Backend

```bash
python ml-model/app.py
```

### Start Frontend

Open:

```text
frontend/index.html
```

or use VS Code Live Server.

---

## Challenges Faced

### District-State Synchronization

Challenge:
Districts and states were initially independent, allowing invalid combinations.

Solution:
Implemented a district-state mapping system and bidirectional filtering logic.

---

### Dropdown Data Loading

Challenge:
Only a subset of districts appeared despite the dataset containing more entries.

Solution:
Debugged API responses using browser developer tools and verified category mappings.

---

### Input Validation

Challenge:
Users could enter unrealistic values.

Solution:
Implemented client-side validation and error messaging.

---

### User Trust and Explainability

Challenge:
A price alone does not explain the prediction.

Solution:
Introduced confidence ratings and property insights.

---

## Future Scope

* Real-world property data integration
* Government circle rate integration
* Advanced market analytics
* User authentication
* Cloud deployment
* Geospatial intelligence features

---

## Screenshots

Add project screenshots inside the screenshots folder and link them here.

---

## Author

Pranjal Srivastava

B.Tech Computer Science Engineering

JECRC University, Jaipur
