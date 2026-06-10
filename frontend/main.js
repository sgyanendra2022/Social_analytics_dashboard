
// ============================================================
// Social Analytics Dashboard — Frontend Logic
// Author : Gyanendra Singh
// GitHub : https://github.com/sgyanendra2022
// © 2025 Gyanendra Singh. All Rights Reserved.
// Unauthorized copying or redistribution is prohibited.
// ============================================================

        function closePopup() {
            document.getElementById('overlay').classList.add('hidden');
        }

        // Close popup when clicking outside of it
        document.getElementById('overlay').addEventListener('click', function(e) {
            if (e.target === this) {
                closePopup();
            }
        });
let globalDetailedData = []; 

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Load: Run the fetch function when the page loads
    fetchAnalyticsData(); 

    // 2. Button Events
    
    // Attach the fetch function to the Analyze button click using its ID
    const fetchButton = document.getElementById('fetchDataButton');
    if (fetchButton) {
        fetchButton.addEventListener('click', fetchAnalyticsData);
    }
    // NOTE: The Date Range toggle button logic has been removed here.
});

// Reusable function to fetch and render data
function fetchAnalyticsData() {
    // Read the user input for the topic, using searchInput1
    const searchInput = document.getElementById('searchInput1');
    const topic = searchInput ? searchInput.value || 'technology' : 'technology';
    
    // The API URL is simplified to only include the topic query
    let API_URL = `http://127.0.0.1:5000/api/analytics?query=${encodeURIComponent(topic)}`;
    
    // Clear previous data while loading new data
    document.getElementById('totalPosts').textContent = 'Loading...';
    document.getElementById('totalEngagement').textContent = 'Loading...';
    document.getElementById('positiveRate').textContent = '...';
    
    // Fetch data
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                // Check for HTTP errors
                throw new Error(`HTTP error! Status: ${response.status}. Check Flask Terminal for Traceback.`);
            }
            return response.json();
        })
        .then(data => {
            console.log(`Data fetched successfully for topic: ${topic}`);
            if (data.error) {
                 // Handle explicit error message from the backend (e.g., if API Key is wrong)
                document.getElementById('totalPosts').textContent = 'API Error';
                document.getElementById('totalEngagement').textContent = data.error;
            } else {
                // Store the full detailed data globally for filtering
                globalDetailedData = data.detailed_data;
                
                // Update dashboard and render charts with the newly fetched data
                updateDashboard(data.summary, globalDetailedData);
                renderTimeSeriesChart(data.summary.time_series);
                
                // Reset table header after a fresh fetch
                filterDataTable({});
            }
        })
        .catch(error => {
            console.error("Error fetching analytics data:", error);
            document.getElementById('totalPosts').textContent = 'FAIL';
            document.getElementById('totalEngagement').textContent = 'Network Error';
        });
}


// --- Chart Instances Storage ---
let sentimentChartInstance = null;
let timeSeriesChartInstance = null; 

function updateDashboard(summary, detailedData) {
    const { total_posts, total_engagement, sentiment_distribution } = summary;

    // 1. Update Key Metrics (Cards)
    document.getElementById('totalPosts').textContent = total_posts;
    document.getElementById('totalEngagement').textContent = total_engagement.toLocaleString();
    
    const positiveRate = total_posts > 0 
        ? ((sentiment_distribution.Positive / total_posts) * 100).toFixed(1)
        : 0;
    document.getElementById('positiveRate').textContent = `${positiveRate}%`;

    // 2. Render Sentiment Chart (Doughnut Chart)
    const sentimentCtx = document.getElementById('sentimentChart').getContext('2d');
    
    if (sentimentChartInstance) {
        sentimentChartInstance.destroy();
    }
    
    sentimentChartInstance = new Chart(sentimentCtx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(sentiment_distribution),
            datasets: [{
                data: Object.values(sentiment_distribution),
                backgroundColor: [
                    'rgba(40, 167, 69, 0.8)', // Green for Positive
                    'rgba(220, 53, 69, 0.8)', // Red for Negative
                    'rgba(108, 117, 125, 0.8)' // Grey for Neutral
                ],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false, // Ensures chart fills its 400px tall container
            plugins: {
                legend: { position: 'top' },
                title: { display: true, text: 'Post Sentiment Breakdown' }
            },
            // Add interactivity - onClick handler for Doughnut Chart
            onClick: (e, elements) => {
                if (elements.length > 0) {
                    const index = elements[0].index;
                    const sentiment = sentimentChartInstance.data.labels[index];
                    filterDataTable({ sentiment: sentiment });
                } else {
                    filterDataTable({}); // Show all if clicking outside a segment
                }
            }
        }
    });
    
    // 3. Render Detailed Data Table - initially with all data
    renderDataTable(detailedData);
}

/**
 * Converts a date string from YYYY-MM-DD format to DD Mon YYYY format (e.g., 2025-10-10 to 10 Oct 2025).
 * @param {string} dateString - The date string in YYYY-MM-DD format.
 * @returns {string} The formatted date string.
 */
function formatDate(dateString) {
    if (!dateString || dateString === 'N/A') return 'N/A';
    
    try {
        // Create a Date object from the YYYY-MM-DD string (ensures correct parsing in most browsers)
        const date = new Date(dateString + 'T00:00:00'); 
        
        // Use toLocaleDateString for a specific format: numeric day, short month name, numeric year
        // We specify 'en-US' to ensure English month names (Oct, Nov, etc.)
        return date.toLocaleDateString('en-US', {
            day: '2-digit', // '10'
            month: 'short', // 'Oct'
            year: 'numeric' // '2025'
        }).replace(/,/, ''); // Remove the comma that toLocaleDateString might insert
        
    } catch (e) {
        console.error("Error formatting date:", dateString, e);
        return dateString; // Return original string on error
    }
}


// Function to render the detailed data table
function renderDataTable(dataToDisplay) {
    const tableBody = document.querySelector('#dataTable tbody');
    tableBody.innerHTML = ''; // Clear existing rows
    
    if (dataToDisplay.length === 0) {
        const row = tableBody.insertRow();
        row.innerHTML = `<td colspan="4" class="text-center text-muted">No posts found for this filter.</td>`;
        return;
    }

    dataToDisplay.forEach(item => {
        const row = tableBody.insertRow();
        const sentimentClass = item.sentiment === "Positive" ? "text-success" : 
                               item.sentiment === "Negative" ? "text-danger" : "text-secondary";
                               
        row.innerHTML = `
            <td>${formatDate(item.date)}</td>
            <td>${item.text}</td>
            <td class="${sentimentClass}"><strong>${item.sentiment}</strong></td>
            <td>${item.engagement}</td>
        `;
    });
    
    // Ensure the Topic column is removed if it was present from the previous comparison version
    const tableHead = document.querySelector('#dataTable thead tr');
    if (tableHead.children.length === 5 && tableHead.children[1].textContent === 'Topic') {
         tableHead.removeChild(tableHead.children[1]);
    }
}

// Function to filter the detailed data table based on chart clicks
function filterDataTable(filter = {}) {
    let filteredData = globalDetailedData;
    
    // Filter by sentiment (from Doughnut Chart)
    if (filter.sentiment) {
        filteredData = filteredData.filter(item => item.sentiment === filter.sentiment);
    }
    
    // Filter by date (from Line Chart)
    if (filter.date) {
        filteredData = filteredData.filter(item => item.date === filter.date);
    }

    renderDataTable(filteredData);
    
    // Update the card header to show the current filter status
    const tableHeader = document.querySelector('#dataTable').closest('.card').querySelector('.card-header');
    if (tableHeader) {
        let title = "Detailed Posts Data"; // Start with the clean default title
        
        // Append filter status if filters are active
        if (filter.sentiment) {
            title += ` (Filtered by Sentiment: ${filter.sentiment})`;
        }
        if (filter.date) {
            title += filter.sentiment ? ` on ${formatDate(filter.date)}` : ` (Filtered by Date: ${formatDate(filter.date)})`;
        }
        
        tableHeader.textContent = title;
    }
}

/**
 * Generates an array of dates between the start and end date (inclusive)
 * @param {string} startDateString - The start date (YYYY-MM-DD).
 * @param {string} endDateString - The end date (YYYY-MM-DD).
 * @returns {string[]} An array of all dates in YYYY-MM-DD format.
 */
function getDatesInRange(startDateString, endDateString) {
    const dates = [];
    let currentDate = new Date(startDateString + 'T00:00:00');
    const endDate = new Date(endDateString + 'T00:00:00');

    while (currentDate <= endDate) {
        const yyyy = currentDate.getFullYear();
        const mm = String(currentDate.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const dd = String(currentDate.getDate()).padStart(2, '0');
        dates.push(`${yyyy}-${mm}-${dd}`);
        
        // Move to the next day
        currentDate.setDate(currentDate.getDate() + 1);
    }
    return dates;
}

// Function to render the Time Series Chart
function renderTimeSeriesChart(timeSeriesData) {
    const rawDates = Object.keys(timeSeriesData); // YYYY-MM-DD
    if (rawDates.length === 0) {
        timeSeriesChartInstance?.destroy();
        return;
    }

    // Determine the full range of dates
    const startDate = rawDates.reduce((min, date) => date < min ? date : min, rawDates[0]);
    const endDate = rawDates.reduce((max, date) => date > max ? date : max, rawDates[0]);
    const fullDates = getDatesInRange(startDate, endDate);
    
    // Create data points for the full date range, filling in 0 for missing dates
    const dataMap = new Map(Object.entries(timeSeriesData));
    
    const positiveData = [];
    const negativeData = [];
    const neutralData = [];

    fullDates.forEach(date => {
        const data = dataMap.get(date) || { Positive: 0, Negative: 0, Neutral: 0 };
        positiveData.push(data.Positive);
        negativeData.push(data.Negative);
        neutralData.push(data.Neutral);
    });

    const tsCtx = document.getElementById('timeSeriesChart').getContext('2d');

    // Destroy existing chart instance
    if (timeSeriesChartInstance) {
        timeSeriesChartInstance.destroy();
    }

    timeSeriesChartInstance = new Chart(tsCtx, {
        type: 'line',
        data: {
            // Use the full, continuous date range for the labels
            labels: fullDates, 
            datasets: [
                {
                    label: 'Positive Posts',
                    data: positiveData,
                    borderColor: 'rgba(40, 167, 69, 1)', // Green
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    pointRadius: 5,
                    fill: true, // Fill area under the curve
                    tension: 0.4 // Smoothing the line
                },
                {
                    label: 'Negative Posts',
                    data: negativeData,
                    borderColor: 'rgba(220, 53, 69, 1)', // Red
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    pointRadius: 5,
                    fill: true, // Fill area under the curve
                    tension: 0.4 // Smoothing the line
                },
                {
                    label: 'Neutral Posts',
                    data: neutralData,
                    borderColor: 'rgba(108, 117, 125, 1)', // Grey
                    backgroundColor: 'rgba(108, 117, 125, 0.1)',
                    pointRadius: 5,
                    fill: true, // Fill area under the curve
                    tension: 0.4 // Smoothing the line
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false, // Ensures chart fills its 400px tall container
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Number of Posts' }
                },
                x: {
                    type: 'category',
                    title: { display: true, text: 'Date' },
                    ticks: {
                        // Use the formatDate function to display DD Mon YYYY on the axis
                        callback: function(value, index, ticks) {
                            // Only show every 3rd tick to prevent overcrowding, and always show the first/last
                            if (index % 3 === 0 || index === 0 || index === fullDates.length - 1) {
                                return formatDate(this.getLabelForValue(value));
                            }
                            return null;
                        }
                    }
                }
            },
            plugins: {
                title: { display: true, text: 'Sentiment Trend Over Time' }
            },
            // Add interactivity - onClick handler for Line Chart
            onClick: (e, elements) => {
                if (elements.length > 0) {
                    const index = elements[0].index;
                    const date = timeSeriesChartInstance.data.labels[index];
                    filterDataTable({ date: date });
                } else {
                    filterDataTable({}); // Show all if clicking outside a point
                }
            }
        }
    });
}
