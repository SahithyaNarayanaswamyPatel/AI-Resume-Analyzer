from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer
import numpy as np
import re

# Load SBERT model once
sbert_model = SentenceTransformer('all-MiniLM-L6-v2')

def preprocess_text(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def extract_keywords(text, top_n=100):
    # Basic keyword extraction using CountVectorizer
    vectorizer = CountVectorizer(stop_words='english', max_features=top_n)
    X = vectorizer.fit_transform([text])
    return set(vectorizer.get_feature_names_out())

def calculate_keyword_match(resume_text, job_text):
    resume_keywords = extract_keywords(resume_text)
    job_keywords = extract_keywords(job_text)

    if not job_keywords:
        return 0.0

    matched_keywords = resume_keywords.intersection(job_keywords)
    match_score = len(matched_keywords) / len(job_keywords)
    return round(match_score, 4)

def calculate_semantic_similarity(resume_text, job_text):
    embeddings = sbert_model.encode([resume_text, job_text])
    sim_score = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
    return round(sim_score, 4)

def calculate_ats_score(resume_text, job_description_text, keyword_weight=0.5, semantic_weight=0.5):
    # Step 1: Preprocess
    resume_clean = preprocess_text(resume_text)
    job_clean = preprocess_text(job_description_text)
    
    # Step 2: Calculate scores
    keyword_score = float(calculate_keyword_match(resume_clean, job_clean))
    semantic_score = float(calculate_semantic_similarity(resume_clean, job_clean))
    
    # Step 3: Final ATS score (weighted)
    ats_score = (keyword_weight * keyword_score) + (semantic_weight * semantic_score)

    # Step 4: Scale to 100%
    keyword_score = round(keyword_score * 100, 2)
    semantic_score = round(semantic_score * 100, 2)
    ats_score = round(ats_score * 100, 2)

    return {
        "keyword_match_score": keyword_score,
        "semantic_similarity_score": semantic_score,
        "final_ats_score": ats_score
    }


# Example usage:
# resume_text = "Your flattened resume text here..."
# job_description_text = "Job description text here..."
# scores = calculate_ats_score(resume_text, job_description_text)
# print(scores)
