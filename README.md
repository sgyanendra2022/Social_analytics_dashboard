# Social Analytics Dashboard

A full-stack sentiment analysis dashboard that fetches real-time news articles on any topic and visualizes public opinion trends using interactive charts. Built with HTML, CSS, JavaScript, and a Python Flask backend.

---

## Screenshots

### Welcome Page
![Welcome Page](Screenshots/Welcome%20page.png)

### Dashboard
![Dashboard](Screenshots/Dashboard.png)

### Analytics Chart & Graph
![Analytics Chart and Graph](Screenshots/Analytics%20chart%2C%20Graph.png)

### Post Data Table
![Post Data](Screenshots/Post%20data.png)

---

## Tech Stack

| Technology | Usage |
|-----------|-------|
| HTML5 | Page structure and markup |
| CSS3 | Styling, animations, responsive layout |
| Vanilla JavaScript (ES6+) | Chart rendering, API calls, DOM manipulation |
| Bootstrap 4 | Responsive grid and UI components |
| Chart.js 4 | Doughnut and line chart visualizations |
| Python 3 | Backend runtime |
| Flask | REST API server |
| Flask-CORS | Cross-origin request handling |
| TextBlob | NLP-based sentiment analysis |
| NewsAPI | Real-time news article data source |

---

## Features

- Topic-based search — analyze any keyword (e.g., AI, Tesla, Climate)
- Real-time news data fetched via NewsAPI (up to 50 articles per query)
- Sentiment classification — Positive, Negative, or Neutral using TextBlob polarity scores
- Interactive doughnut chart — click a segment to filter the table by sentiment
- Time-series line chart — tracks sentiment day by day, click a point to filter by date
- Metric cards — total posts analyzed, total engagement score, positive sentiment rate
- Scrollable detailed data table with date, snippet, sentiment, and engagement
- Animated welcome popup on first load
- Fully responsive layout

---

## Project Structure

```
Social_analytics_dashboard/
│
├── backend/
│   ├── app.py              # Flask API — fetches news & runs sentiment analysis
│   └── requirements.txt    # Python dependencies
│
├── frontend/
│   ├── index.html          # Main dashboard UI
│   ├── main.js             # Chart rendering, API calls, table & filter logic
│   └── style.css           # Custom styles, animations, responsive layout
│
└── Screenshots/
    ├── Welcome page.png
    ├── Dashboard.png
    ├── Analytics chart, Graph.png
    └── Post data.png
```

---

## Getting Started

### Prerequisites

- Python 3.8+
- A free [NewsAPI](https://newsapi.org/register) API key

### 1. Clone the repository

```bash
git clone https://github.com/your-username/Social_analytics_dashboard.git
cd Social_analytics_dashboard
```

### 2. Create and activate a virtual environment

```bash
python -m venv .venv

# Windows (PowerShell)
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install flask flask-cors textblob newsapi-python
```

### 4. Add your NewsAPI key

Open `backend/app.py` and replace the key on this line:

```python
NEWS_API_KEY = "your_api_key_here"
```

Get a free key at [https://newsapi.org/register](https://newsapi.org/register)

### 5. Run the backend

```bash
cd backend
python app.py
```

Flask server starts at `http://127.0.0.1:5000`

### 6. Open the frontend

Open `frontend/index.html` directly in any modern browser. No extra server needed.

---

### Quick Demo

1. Wait for the welcome popup to load, then click **Get Started**
2. The dashboard auto-loads with the default topic `technology`
3. Type any topic in the search bar (e.g., `AI`, `Tesla`, `India`) and click **Analyze Topic**
4. Click any segment on the **doughnut chart** to filter the table by that sentiment
5. Click any point on the **line chart** to filter the table by that date
6. Click anywhere outside a chart element to reset the table filter

---

## API Reference

### `GET /api/analytics`

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `query` | string | `technology` | Topic keyword to analyze |

**Sample Response**

```json
{
  "summary": {
    "total_posts": 48,
    "total_engagement": 2340,
    "sentiment_distribution": {
      "Positive": 22,
      "Negative": 10,
      "Neutral": 16
    },
    "time_series": {
      "2025-06-01": { "Positive": 3, "Negative": 1, "Neutral": 2 }
    }
  },
  "detailed_data": [
    {
      "text": "Article snippet...",
      "sentiment": "Positive",
      "engagement": 45,
      "date": "2025-06-01"
    }
  ]
}
```

---

## How It Works

1. User enters a topic and clicks **Analyze Topic**
2. Frontend calls `GET /api/analytics?query=<topic>` on the Flask backend
3. Flask fetches up to 50 recent English articles from NewsAPI
4. Each article's title + description is analyzed with TextBlob:
   - Polarity > 0.1 → **Positive**
   - Polarity < −0.1 → **Negative**
   - Otherwise → **Neutral**
5. Results are aggregated by date and returned as JSON
6. Frontend renders the charts and populates the table

---

## Data Source

All article data is fetched live from [NewsAPI](https://newsapi.org/). Data is not persisted — each search fetches fresh results. A production version would require a database, user authentication, and a secured API key via environment variables.

---

## License

This project is licensed under the MIT License — free to use, modify, and distribute.

---

## Author

**Gyanendra Singh**  
Built as a full-stack project for learning and portfolio purposes.  
GitHub: [sgyanendra2022](https://github.com/sgyanendra2022)
