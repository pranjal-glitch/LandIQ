console.log("SCRIPT LOADED");

let trendChart = null;
let districtStateMap = {};
let allDistricts = [];

let districtCoordinates = {};

window.onload = async function () {

    initializeMap();

    districtCoordinates = {

    "Varanasi":
        [25.3176, 82.9739],

    "Jaipur":
        [26.9124, 75.7873],

    "Lucknow":
        [26.8467, 80.9462],

    "Noida":
        [28.5355, 77.3910]

};

    console.log("WINDOW LOADED");

    try {

        console.log("FETCHING DATA");

        const response = await fetch(
            "http://127.0.0.1:5000/categories"
        );

        const data = await response.json();

        
        console.log("DATA RECEIVED");
        console.log(data);

        allDistricts = data.District;

districtStateMap =
    data.district_state_map || {};

fillDropdown("district", data.District);

fillDropdown("state", data.State);

fillDropdown("landType", data.Land_Type);

fillDropdown("areaType", data.Area_Type);

fillDropdown("zoneType", data.Zone_Type);

fillDropdown(
    "roadConnectivity",
    data.Road_Connectivity
);

fillDropdown(
    "floodRisk",
    data.Flood_Risk
);

setupDependentDropdowns();

    } catch (error) {

        console.log("ERROR OCCURRED");
        console.error(error);

    }

    validateScore("development", "development-error");
    validateScore("waterScore", "water-error");
    validateScore("electricityScore", "electricity-error");

    renderHistory();
};
function fillDropdown(id, values) {

    const dropdown = document.getElementById(id);

    if (!dropdown) {
        return;
    }

    dropdown.innerHTML = '<option value="">Select</option>';

    values.forEach(value => {
        const option = document.createElement("option");
        option.value       = value;
        option.textContent = value;
        dropdown.appendChild(option);
    });
}

function setupDependentDropdowns() {

    const district =
        document.getElementById("district");

    const state =
        document.getElementById("state");

    district.addEventListener(
        "change",
        function () {

            const selectedDistrict =
                district.value;

            if (
                districtStateMap[selectedDistrict]
            ) {

                state.value =
                    districtStateMap[
                        selectedDistrict
                    ];
            }
        }
    );

    district.addEventListener(
        "change",
        function () {

            const coords =
                districtCoordinates[
                    district.value
                ];

            if (!coords) return;

            map.setView(coords, 11);

            if (marker) {
                map.removeLayer(marker);
            }

            marker = L.marker(coords)
                .addTo(map);
        }
    );

    state.addEventListener(
        "change",
        function () {

            const selectedState =
                state.value;

            let filteredDistricts;

if (
    selectedState === "" ||
    selectedState === "All States"
) {

    filteredDistricts =
        allDistricts;

} else {

    filteredDistricts =
        allDistricts.filter(
            district =>
                districtStateMap[district] ===
                selectedState
        );
}

            fillDropdown(
                "district",
                filteredDistricts
            );
        }
    );
}
async function predictPrice() {

    const areaInput  = document.getElementById("area");
    const devInput   = document.getElementById("development");
    const btn        = document.querySelector(".btn-predict");
    const btnLabel   = btn.querySelector(".btn-label");
    const btnArrow   = btn.querySelector(".btn-arrow");
    const btnLoader  = btn.querySelector(".btn-loader");
    const resultBox  = document.getElementById("result");
    const resultAmount = document.getElementById("result-amount");
    const resultSub  = document.getElementById("result-sub");
    const confidenceBadge = document.getElementById("confidence-badge");

    const area        = Number(areaInput.value);
    const development = Number(devInput.value);
    const district    = document.getElementById("district").value;
    const state       = document.getElementById("state").value;
    const landType    = document.getElementById("landType").value;

    const areaType = document.getElementById("areaType").value;
    const zoneType = document.getElementById("zoneType").value;
    const roadConnectivity = document.getElementById("roadConnectivity").value;
    const floodRisk = document.getElementById("floodRisk").value;
    const waterScore = Number(document.getElementById("waterScore").value);
    const electricityScore = Number(document.getElementById("electricityScore").value);

    if (!district) { alert("Please select a district"); return; }
    if (!state) { alert("Please select a state"); return; }
    if (!landType) { alert("Please select a land type"); return; }
    if (!areaType) { alert("Please select an area type"); return; }
    if (!zoneType) { alert("Please select a zone type"); return; }
    if (!roadConnectivity) { alert("Please select road connectivity"); return; }
    if (!floodRisk) { alert("Please select flood risk"); return; }

    if (!area || area <= 0) {
        shake(areaInput);
        areaInput.focus();
        return;
    }

    if (devInput.value !== "" && (development < 0 || development > 10)) {
        shake(devInput);
        devInput.focus();
        return;
    }

    btn.disabled     = true;
    btnLabel.hidden  = true;
    btnArrow.hidden  = true;
    btnLoader.hidden = false;
    resultBox.hidden = true;

    resultBox.style.background   = "";
    resultBox.style.borderColor  = "";
    resultBox.querySelector(".result-label").style.color   = "";
    resultBox.querySelector(".result-label").textContent   = "Estimated Market Value";
    resultBox.querySelector(".result-note").textContent    = "Based on your inputs. This is an AI-generated estimate.";

    try {
        const response = await fetch("http://127.0.0.1:5000/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                District: district,
                State: state,
                Land_Type: landType,
                Area_Type: areaType,
                Zone_Type: zoneType,
                Road_Connectivity: roadConnectivity,
                Flood_Risk: floodRisk,
                Area_SqFt: area,
                Development_Index: development,
                Water_Supply_Score: waterScore,
                Electricity_Score: electricityScore
            }),
        });

        if (!response.ok) throw new Error(`Server error: ${response.status}`);

        const data = await response.json();

        const insightsList = document.getElementById("insights-list");

        let insights = [];

        if (areaType === "Urban") insights.push("✓ Urban Area");
        if (landType === "Residential") insights.push("✓ Residential Property");
        if (landType === "Commercial") insights.push("✓ Commercial Potential");
        if (landType === "Agricultural") insights.push("✓ Agricultural Land");
        if (floodRisk === "Low") insights.push("✓ Low Flood Risk");

        if (development >= 8) insights.push("✓ Excellent Infrastructure");
        else if (development >= 5) insights.push("✓ Developing Area");

        if (waterScore >= 8 && electricityScore >= 8) insights.push("✓ Strong Utilities");

        if (area >= 5000) insights.push("✓ Large Land Parcel");
        else if (area >= 2000) insights.push("✓ Medium Sized Plot");

        if (roadConnectivity === "Highway" || roadConnectivity === "Expressway") {
            insights.push("✓ Excellent Road Connectivity");
        }

        insightsList.innerHTML = "";

        insights.forEach(item => {
            const li = document.createElement("li");
            li.textContent = item;
            insightsList.appendChild(li);
        });

        let confidence = "Low";

        if (development >= 8 && waterScore >= 8 && electricityScore >= 8 && floodRisk === "Low") {
            confidence = "High";
        } else if (development >= 5) {
            confidence = "Medium";
        }

        confidenceBadge.textContent = "Property Quality: " + confidence;

        if (confidence === "High") {
            confidenceBadge.style.background = "#ecfdf5";
            confidenceBadge.style.color = "#059669";
        } else if (confidence === "Medium") {
            confidenceBadge.style.background = "#fef3c7";
            confidenceBadge.style.color = "#d97706";
        } else {
            confidenceBadge.style.background = "#fee2e2";
            confidenceBadge.style.color = "#dc2626";
        }

        resultAmount.textContent = formatINR(data.predicted_price_inr);
        savePrediction(district, formatINR(data.predicted_price_inr));
        generateTrendChart(data.predicted_price_inr);

        // ADDED: populate the price-range element so downloadReport()
        // has real data to read later. The backend already returns
        // lower_price / upper_price — this was the only place that
        // ever needed to display them.
        const priceRangeEl = document.getElementById("price-range");
        if (priceRangeEl) {
            priceRangeEl.textContent =
                `${formatINR(data.lower_price)} - ${formatINR(data.upper_price)}`;
        }

        if (data.predicted_price_lakh || data.predicted_price_crore) {
            resultSub.innerHTML = `${data.predicted_price_lakh} Lakh &nbsp;·&nbsp; ${data.predicted_price_crore} Crore`;
        } else {
            resultSub.textContent = "";
        }

        resultBox.hidden = false;

    } catch (err) {
        resultAmount.textContent = "Request failed";
        resultSub.textContent    = "";
        resultBox.style.background  = "linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)";
        resultBox.style.borderColor = "#fca5a5";
        resultBox.querySelector(".result-label").style.color = "#dc2626";
        resultBox.querySelector(".result-label").textContent = "Error";
        resultBox.querySelector(".result-note").textContent  =
            err.message || "Could not reach the prediction server.";
        resultBox.hidden = false;
        console.error(err);

    } finally {
        btn.disabled     = false;
        btnLabel.hidden  = false;
        btnArrow.hidden  = false;
        btnLoader.hidden = true;
    }
}

function formatINR(value) {
    if (!value && value !== 0) return "—";
    const num = Number(value);
    if (isNaN(num)) return String(value);
    return "₹ " + num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function validateScore(inputId, errorId) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);

    input.addEventListener("input", function () {
        const value = Number(input.value);
        if (value > 10) {
            error.textContent = "Please enter a value between 0 and 10";
            input.value = 10;
        } else if (value < 0) {
            error.textContent = "Value cannot be negative";
            input.value = 0;
        } else {
            error.textContent = "";
        }
    });
}

function shake(el) {
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");

    el.addEventListener("animationend", () => {
        el.classList.remove("shake");
    }, { once: true });

    if (!document.getElementById("shake-style")) {
        const style = document.createElement("style");
        style.id = "shake-style";
        style.textContent = `
            @keyframes shake {
                0%,100% { transform: translateX(0); }
                20%     { transform: translateX(-6px); }
                40%     { transform: translateX(6px); }
                60%     { transform: translateX(-4px); }
                80%     { transform: translateX(4px); }
            }
            .shake {
                animation: shake 0.35s ease both;
                border-color: #f87171 !important;
                box-shadow: 0 0 0 4px rgba(248,113,113,0.2) !important;
            }
        `;
        document.head.appendChild(style);
    }
}

function savePrediction(district, price) {
    let history = JSON.parse(localStorage.getItem("landiq_history")) || [];

    history.unshift({
        district: district,
        price: price,
        time: new Date().toLocaleString()
    });

    history = history.slice(0, 5);

    localStorage.setItem("landiq_history", JSON.stringify(history));

    renderHistory();
}

function renderHistory() {
    const historyList = document.getElementById("history-list");
    if (!historyList) return;

    const history = JSON.parse(localStorage.getItem("landiq_history")) || [];

    historyList.innerHTML = "";

    history.forEach(item => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${item.district}</strong> - ${item.price}`;
        historyList.appendChild(li);
    });
}

// jsPDF's built-in fonts (Helvetica/Times/Courier) only support the
// Latin-1 character set. The ₹ (Rupee) and ✓ (checkmark) symbols used
// elsewhere in the UI aren't in that set — jsPDF silently substitutes a
// fallback glyph for them and its width calculation for the rest of
// that line breaks, producing the huge gapped-out spacing you saw in
// the PDF. This swaps those specific symbols for plain-text equivalents
// (and strips anything else outside Latin-1 as a safety net) only for
// text drawn into the PDF — the on-screen UI is untouched.
function pdfSafe(text) {
    return String(text)
        .replace(/₹/g, "Rs. ")
        .replace(/✓/g, "-")
        .replace(/[^\x00-\xFF]/g, "");
}

function downloadReport() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const district = document.getElementById("district").value;
    const state = document.getElementById("state").value;
    const landType = document.getElementById("landType").value;
    const area = document.getElementById("area").value;
    const value = pdfSafe(document.getElementById("result-amount").textContent);
    const quality = pdfSafe(document.getElementById("confidence-badge").textContent);

    const reportId = "LQ-" + Date.now();
    const generatedOn = new Date().toLocaleString();
    const insights = document.querySelectorAll("#insights-list li");

    // priceRangeEl may not exist if you haven't added the
    // #price-range element to your HTML — guarded so it doesn't crash.
    const priceRangeEl = document.getElementById("price-range");
    const priceRange = pdfSafe(priceRangeEl ? priceRangeEl.textContent : "Not Available");

    // HEADER
    doc.setFontSize(24);
    doc.text("LANDIQ", 20, 20);

    doc.setFontSize(11);
    doc.text("AI-Powered Property Valuation", 20, 28);

    doc.line(20, 34, 190, 34);

    // REPORT INFO
    doc.setFontSize(10);
    doc.text(`Report ID: ${reportId}`, 20, 45);
    doc.text(`Generated On: ${generatedOn}`, 20, 52);

    // PROPERTY DETAILS
    doc.setFontSize(14);
    doc.text("PROPERTY DETAILS", 20, 68);

    doc.setFontSize(11);
    doc.text(`District: ${district}`, 25, 78);
    doc.text(`State: ${state}`, 25, 86);
    doc.text(`Land Type: ${landType}`, 25, 94);
    doc.text(`Area: ${area} sq ft`, 25, 102);

    // VALUATION
    doc.setFontSize(14);
    doc.text("VALUATION", 20, 120);

    doc.setFontSize(12);
    doc.text(`Estimated Value: ${value}`, 25, 130);
    doc.text(`${priceRange}`, 25, 138);

    // PROPERTY QUALITY
    doc.setFontSize(14);
    doc.text("PROPERTY QUALITY", 20, 156);

    doc.setFontSize(12);
    doc.text(quality, 25, 166);

    // INSIGHTS
    let y = 184;

    doc.setFontSize(14);
    doc.text("KEY INSIGHTS", 20, y);
    y += 10;

    doc.setFontSize(11);
    insights.forEach(item => {
        doc.text("- " + pdfSafe(item.textContent), 25, y);
        y += 8;
    });

    // DISCLAIMER
    y += 12;
    doc.setFontSize(13);
    doc.text("DISCLAIMER", 20, y);
    y += 10;

    doc.setFontSize(9);
    doc.text(
        "This valuation is generated using a machine learning model trained on regional land data.",
        20,
        y
    );
    y += 6;
    doc.text(
        "The estimate should be used for informational purposes only and not as an official appraisal.",
        20,
        y
    );

    doc.save(`LandIQ_Report_${reportId}.pdf`);
}

let map;
let marker;

function initializeMap() {
    map = L.map("map").setView([25.3176, 82.9739], 6);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap"
    }).addTo(map);
}

function generateTrendChart(predictedPrice) {
    const ctx = document.getElementById("trendChart");
    if (!ctx) return;

    if (trendChart) {
        trendChart.destroy();
    }

    const values = [
        predictedPrice * 0.70,
        predictedPrice * 0.78,
        predictedPrice * 0.86,
        predictedPrice * 0.94,
        predictedPrice
    ];

    trendChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: ["2021", "2022", "2023", "2024", "2025"],
            datasets: [{
                label: "Estimated Market Value",
                data: values,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            }
        }
    });
}