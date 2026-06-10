# ============================================================
# Social Analytics Dashboard — Backend API
# Author : Gyanendra Singh
# GitHub : https://github.com/sgyanendra2022
# © 2025 Gyanendra Singh. All Rights Reserved.
# Unauthorized copying or redistribution is prohibited.
# ============================================================

from flask import Flask, jsonify, request
from flask_cors import CORS
from textblob import TextBlob 
from newsapi import NewsApiClient 
import os
from datetime import datetime
from collections import defaultdict

app = Flask(__name__)
CORS(app) 

NEWS_API_KEY = "38a9c97062994514b9b816b22257fb95" 


try:
    newsapi = NewsApiClient(api_key=NEWS_API_KEY)
except Exception as e:
    print(f"NewsAPI Initialization Error: {e}")
    newsapi = None 
    
# --- DATA & ANALYTICS FUNCTION ---
def fetch_and_analyze_data(query="technology", limit=50):
    """Fetches real articles from News API and performs sentiment analysis, including time-series data."""
    if not newsapi:
        return {"error": "API credentials invalid or missing."}
        
    articles_data = []
    daily_sentiment_counts = defaultdict(lambda: {'Positive': 0, 'Negative': 0, 'Neutral': 0})
    
    # 1. Fetch Data using NewsApiClient
    try:
        top_articles = newsapi.get_everything(
            q=query, 
            language='en',
            sort_by='relevancy',
            page_size=limit 
        )
        
        # NewsAPI returns a list of articles under the 'articles' key
        for article in top_articles.get('articles', []):
            published_at = article.get('publishedAt')
            if published_at:
                article_date = published_at[:10] 
            else:
                continue

            # Combine title and description for sentiment analysis
            full_text = f"{article.get('title', '')} {article.get('description', '')}"
            
            # 2. Perform Sentiment Analysis (Keep existing logic)
            analysis = TextBlob(full_text)
            polarity = analysis.sentiment.polarity
            
            if polarity > 0.1:
                sentiment = "Positive"
            elif polarity < -0.1:
                sentiment = "Negative"
            else:
                sentiment = "Neutral"
            
            daily_sentiment_counts[article_date][sentiment] += 1
            
            # 3. Store Data - IMPROVED ENGAGEMENT METRIC LOGIC
            text_length = len(full_text)
            base_engagement = min(text_length // 25, 100) 
            sentiment_modifier = int(polarity * 10) 
            engagement = max(10, base_engagement + sentiment_modifier)
            
            articles_data.append({
                "text": full_text[:150] + "..." if len(full_text) > 150 else full_text,
                "sentiment": sentiment,
                "engagement": engagement,
                "date": article_date
            })
            
    except Exception as e:
        print(f"Error fetching data from News API: {e}")
        return {"error": f"Error fetching data: {e}"}

    # 4. Aggregate Results 
    positive_count = sum(1 for p in articles_data if p['sentiment'] == 'Positive')
    negative_count = sum(1 for p in articles_data if p['sentiment'] == 'Negative')
    neutral_count = sum(1 for p in articles_data if p['sentiment'] == 'Neutral')
    total_engagement = sum(p['engagement'] for p in articles_data)
    total_posts = len(articles_data)
    
    sorted_time_series = dict(sorted(daily_sentiment_counts.items()))

    analytics_summary = {
        "total_posts": total_posts,
        "total_engagement": total_engagement,
        "sentiment_distribution": {
            "Positive": positive_count,
            "Negative": negative_count,
            "Neutral": neutral_count
        },
        "time_series": sorted_time_series
    }
    
    return jsonify(summary=analytics_summary, detailed_data=articles_data)

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    query = request.args.get('query', 'technology')
    return fetch_and_analyze_data(query=query)

if __name__ == '__main__':
    print("Starting Flask Backend on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
