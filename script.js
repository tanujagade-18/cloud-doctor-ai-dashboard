
const API_URL = "https://ov340sfkrj.execute-api.ap-south-1.amazonaws.com/dashboard";

// Load Dashboard Data
async function loadDashboard() {
    const refreshBtn = document.getElementById("refreshBtn");
    const container = document.getElementById("instancesContainer");
    const historyTable = document.getElementById("historyTable");

    try {
        refreshBtn.disabled = true;
        refreshBtn.textContent = "Loading...";

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const apiData = await response.json();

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

        if (!Array.isArray(dashboardData)) {
            throw new Error("Dashboard data is not an array");
        }

        console.log("Dashboard Data:", dashboardData);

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
            `<tr><td colspan="7">Unable to load monitoring history.</td></tr>`;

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
        if (instance.status === "HEALTHY") healthy++;
        if (instance.status === "WARNING") warning++;
        if (instance.status === "CRITICAL") critical++;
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

        const card = document.createElement("div");
        card.className = "instance-card";

        const heading = document.createElement("h3");
        heading.textContent =
            instance.instance_name || "Unnamed Instance";

        const id = document.createElement("p");
        id.textContent =
            "Instance ID: " + (instance.instance_id || "N/A");

        const ip = document.createElement("p");
        ip.textContent =
            "Private IP: " + (instance.private_ip || "N/A");

        const state = document.createElement("p");
        state.textContent =
            "Instance State: " + (instance.instance_state || "N/A");

        const cpu = document.createElement("p");
        cpu.textContent =
            "CPU Usage: " +
            (instance.cpu_usage !== undefined
                ? instance.cpu_usage + "%"
                : "N/A");

        const statusElement = document.createElement("span");
        statusElement.className = "status " + status.toLowerCase();
        statusElement.textContent = status;

        const mode = document.createElement("p");
        mode.textContent = "Mode: " + (instance.mode || "N/A");

        const alert = document.createElement("p");
        alert.textContent =
            "Alert Sent: " + (instance.alert_sent ? "Yes" : "No");

        const updated = document.createElement("p");
        updated.textContent =
            "Last Updated: " +
            (instance.last_updated
                ? new Date(instance.last_updated).toLocaleString()
                : "N/A");

        card.append(
            heading,
            id,
            ip,
            state,
            cpu,
            statusElement,
            mode,
            alert,
            updated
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
            instance_id: instance.instance_id,
            instance_name:
                record.instance_name || instance.instance_name
        }))
    );

    allRecords.sort((a, b) =>
        new Date(b.alert_time) - new Date(a.alert_time)
    );

    allRecords.forEach(record => {

        const row = document.createElement("tr");

        const values = [
            record.instance_name || "Unnamed Instance",
            record.instance_id || "N/A",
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
            `<tr><td colspan="7">No monitoring history available.</td></tr>`;
    }
}


// Refresh Button
document.getElementById("refreshBtn")
    .addEventListener("click", loadDashboard);


// Initial Dashboard Load
loadDashboard();


// Automatic Refresh Every 60 Seconds
setInterval(loadDashboard, 60000);
