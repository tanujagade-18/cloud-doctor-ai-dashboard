
const API_URL = "https://ov340sfkrj.execute-api.ap-south-1.amazonaws.com/dashboard";

// Load Dashboard Data
async function loadDashboard() {
    const refreshBtn = document.getElementById("refreshBtn");
    const container = document.getElementById("instancesContainer");
    const historyTable = document.getElementById("historyTable");

    try {
        refreshBtn.disabled = true;
        refreshBtn.textContent = "Loading...";

        console.log("Connecting to Cloud Doctor API...");

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        console.log("API HTTP Status:", response.status);

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const apiData = await response.json();

        console.log("Raw API Response:", apiData);

        // Handle different API response formats
        let dashboardData;

        if (Array.isArray(apiData)) {
            dashboardData = apiData;

        } else if (typeof apiData.body === "string") {
            dashboardData = JSON.parse(apiData.body);

        } else if (apiData.body) {
            dashboardData = apiData.body;

        } else {
            throw new Error("Unexpected API response format");
        }

        // Validate dashboard data
        if (!Array.isArray(dashboardData)) {
            throw new Error("Dashboard data is not an array");
        }

        console.log("Dashboard Data:", dashboardData);

        // Update dashboard sections
        updateSummary(dashboardData);
        displayInstances(dashboardData);
        displayHistory(dashboardData);

        document.getElementById("lastUpdated").textContent =
            "Last updated: " + new Date().toLocaleString();

    } catch (error) {
        console.error("Dashboard Error:", error);

        container.textContent =
            "Unable to load dashboard data: " + error.message;

        historyTable.innerHTML =
            `<tr><td colspan="6">Unable to load monitoring history.</td></tr>`;

    } finally {
        refreshBtn.disabled = false;
        refreshBtn.textContent = "Refresh Dashboard";
    }
}


// Update Summary Cards
function updateSummary(data) {

    let healthy = 0;
    let warning = 0;
    let critical = 0;

    data.forEach(instance => {

        if (instance.status === "HEALTHY") {
            healthy++;
        }

        if (instance.status === "WARNING") {
            warning++;
        }

        if (instance.status === "CRITICAL") {
            critical++;
        }
    });

    document.getElementById("totalInstances").textContent = data.length;
    document.getElementById("healthyCount").textContent = healthy;
    document.getElementById("warningCount").textContent = warning;
    document.getElementById("criticalCount").textContent = critical;
}


// Display EC2 Instance Cards
function displayInstances(data) {

    const container = document.getElementById("instancesContainer");

    container.innerHTML = "";

    data.forEach(instance => {

        const status = instance.status || "NO_DATA";
        const statusClass = status.toLowerCase();

        const card = document.createElement("div");
        card.className = "instance-card";

        const heading = document.createElement("h3");
        heading.textContent = "EC2 Instance";

        const id = document.createElement("p");
        id.textContent = "Instance ID: " + instance.instance_id;

        const cpu = document.createElement("p");
        cpu.textContent =
            "CPU Usage: " +
            (instance.cpu_usage !== undefined
                ? instance.cpu_usage + "%"
                : "N/A");

        const statusElement = document.createElement("span");
        statusElement.className = "status " + statusClass;
        statusElement.textContent = status;

        const mode = document.createElement("p");
        mode.textContent = "Mode: " + (instance.mode || "N/A");

        const alert = document.createElement("p");
        alert.textContent =
            "Alert Sent: " + (instance.alert_sent ? "Yes" : "No");

        card.append(
            heading,
            id,
            cpu,
            statusElement,
            mode,
            alert
        );

        container.appendChild(card);
    });
}


// Display Monitoring History
function displayHistory(data) {

    const table = document.getElementById("historyTable");

    table.innerHTML = "";

    const allRecords = data.flatMap(instance =>

        (instance.history || []).map(record => ({
            ...record,
            instance_id: instance.instance_id
        }))

    );

    // Sort newest records first
    allRecords.sort((a, b) =>
        new Date(b.alert_time) - new Date(a.alert_time)
    );

    allRecords.forEach(record => {

        const row = document.createElement("tr");

        const values = [
            record.instance_id,
            record.cpu_usage !== undefined
                ? record.cpu_usage + "%"
                : "N/A",
            record.status || "N/A",
            record.mode || "N/A",
            record.alert_sent ? "Yes" : "No",
            record.alert_time
                ? new Date(record.alert_time).toLocaleString()
                : "N/A"
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        table.appendChild(row);
    });

    if (allRecords.length === 0) {

        table.innerHTML =
            `<tr><td colspan="6">No monitoring history available.</td></tr>`;
    }
}


// Refresh Button
document.getElementById("refreshBtn")
    .addEventListener("click", loadDashboard);


// Initial Dashboard Load
loadDashboard();


// Automatic Refresh Every 60 Seconds
setInterval(loadDashboard, 60000);
