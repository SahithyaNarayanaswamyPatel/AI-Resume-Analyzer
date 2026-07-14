# ======== app/services/resume_similarity_service.py ========

from flask import current_app
from google.cloud.firestore_v1.base_query import FieldFilter
from sentence_transformers import SentenceTransformer, util
from rank_bm25 import BM25Okapi
from app.services.token_service import verify_jwt_token
from app.services.llm_service import generate_improved_sections_with_llm, generate_ats_score_and_improvements
from app.services.updated_ats_score_service import calculate_ats_score
import re
import json
from datetime import datetime
from collections import Counter
from keybert import KeyBERT
from rapidfuzz import fuzz


# ✅ Load sentence-transformer model only once
embedder_model = SentenceTransformer("sentence-transformers/multi-qa-MiniLM-L6-cos-v1")

# ✅ Bias terms list
bias_terms = ['he', 'she', 'him', 'her', 'manpower', 'chairman', 'man-made', 'blacklist', 'whitelist']

# ======= HELPER FUNCTIONS =======

def detect_bias_terms(text: str) -> list:
    """Detect basic bias terms in resume."""
    found_terms = [term for term in bias_terms if re.search(r'\b' + re.escape(term) + r'\b', text, re.IGNORECASE)]
    return found_terms

def split_sections(flat_text: str) -> dict:
    """Split resume text into skills, experience, education sections."""
    sections = {"skills": "", "experience": "", "education": ""}
    text = flat_text.lower()

    skills_match = re.search(r'(skills|technical skills|key skills)(.*?)(experience|work experience|employment history|education|certifications|projects|$)', text, re.DOTALL)
    exp_match = re.search(r'(experience|work experience|employment history)(.*?)(education|skills|certifications|projects|$)', text, re.DOTALL)
    edu_match = re.search(r'(education|academic background)(.*?)(experience|skills|certifications|projects|$)', text, re.DOTALL)

    if skills_match:
        sections['skills'] = skills_match.group(2).strip()
    if exp_match:
        sections['experience'] = exp_match.group(2).strip()
    if edu_match:
        sections['education'] = edu_match.group(2).strip()

    return sections

def flatten_job_description(job_data: dict) -> str: #
    """Flatten multiple job fields into a single comparable string."""
    fields_to_include = ["description", "jobTitle", "jobRole", "jobType", "pay", "exp", "skills", "education", "companyType", "questionnaireFocus"]
    text_parts = []

    for field in fields_to_include:
        value = job_data.get(field)
        if isinstance(value, list):
            text_parts.extend(value)
        elif isinstance(value, str):
            text_parts.append(value)

    return " ".join(text_parts)
kw_model = KeyBERT()

def extract_keybert_keywords(text, top_k=30): #
    """Extract top keyphrases from job description using KeyBERT."""
    #print(text)
    keywords = kw_model.extract_keywords(text, top_n=top_k, stop_words='english')
    #print(keywords)
    return [kw[0] for kw in keywords]

def get_fuzzy_match_keywords(job_keywords, resume_text, threshold=75): #
    """Check if each job keyword fuzzily exists in resume."""
    matching_terms = []
    missing_terms = []
    resume_text_lower = resume_text.lower()

    for keyword in job_keywords:
        score = fuzz.partial_ratio(keyword.lower(), resume_text_lower)
        if score >= threshold:
            matching_terms.append(keyword)
        else:
            missing_terms.append(keyword)

    return matching_terms, missing_terms

# ======= MAIN SERVICE FUNCTIONS =======

def compare_resume_to_job(resume_id, resume_name, email, job_id):
    """Compare resume to job description, calculate similarity + ATS score, and list matching + missing job keywords."""
    db = current_app.db

    try:
        # 📄 Fetch resume text
        resume_ref = db.collection("resumes").document(email).collection(resume_name).document(resume_id)
        resume_doc = resume_ref.get()
        if not resume_doc.exists:
            return {"status": "failure", "message": "Resume not found"}, 404

        resume_text = resume_doc.to_dict().get("extractedText", "")
        if not resume_text:
            return {"status": "failure", "message": "No resume text found"}, 422

        # 📄 Fetch job description
        job_docs = db.collection("jobOpenings").where(filter=FieldFilter("jobId", "==", job_id)).get()
        if not job_docs:
            return {"status": "failure", "message": "Job not found"}, 404

        job_data = job_docs[0].to_dict()
        job_text = flatten_job_description(job_data)
        sections = split_sections(job_text)
        print(sections)

        # 🤖 Similarity scoring
        resume_embedding = embedder_model.encode(resume_text, convert_to_tensor=True)
        job_embedding = embedder_model.encode(job_text, convert_to_tensor=True)
        similarity = util.cos_sim(resume_embedding, job_embedding)
        similarity_score = float(similarity[0][0])

        # 📈 ATS scoring
        scores = calculate_ats_score(resume_text, job_text)

        # 🔍 Extract job keywords and check semantic match
        # 🔍 Extract semantic keyphrases from job description and match against resume
        job_keywords = extract_keybert_keywords(job_text, top_k=20)
        matching_terms, missing_terms = get_fuzzy_match_keywords(job_keywords, resume_text, threshold=75)


        # 📂 Firestore structure
        analysis_doc_data = {
            "resumeName": resume_name,
            "resumeId": resume_id,
            "similarityScore": round(similarity_score * 100, 2),
            "atsScore": scores,
            "matchingTerms": matching_terms,
            "bias_terms": detect_bias_terms(resume_text),
            "missingTerms": missing_terms,
            "lastUpdated": datetime.utcnow()
        }

        # 🔥 Always overwrite one document: analysis/{jobId}/{email}/fixed_doc
        analysis_doc_ref = db.collection("analysis").document(job_id).collection(email).document("analysisData")
        analysis_doc_ref.set(analysis_doc_data)

        return {
            "status": "success",
            "message": "Similarity and ATS calculated successfully",
            "similarityScore": round(similarity_score * 100, 2),
            "resume_id": resume_id,
            "resumeName": resume_name,
            "atsScore": scores,
            "matchingTerms": matching_terms,
            "missingTerms": missing_terms
        }, 200

    except Exception as e:
        print("❌ Error in compare_resume_to_job:", str(e))
        return {"status": "failure", "message": "Comparison failed", "error": str(e)}, 500
    
def generate_resume_suggestions_from_token(token, resume_name, job_id):
    """Generate resume improvement suggestions using LLM."""
    try:
        decoded = verify_jwt_token(token)
        email = decoded.get("email")
        if not email:
            return {"status": "failure", "message": "Invalid token"}, 401

        db = current_app.db

        # 📄 Fetch resume
        resume_docs = db.collection(f"resumes/{email}/{resume_name}").get()
        resume_analysis_ref = db.collection("analysis").document(job_id).collection(email).document("analysisData")
        resume_analysis = resume_analysis_ref.get()
        resume_analysis_data = resume_analysis.to_dict()
        missingTerms = resume_analysis_data["missingTerms"]
        matchingTerms = resume_analysis_data["matchingTerms"]


        print(1)
        if resume_analysis.exists:
            print(resume_analysis_data)
        else:
            print("❌ No analysis data found for this resume.")
        if not resume_docs:
            return {"status": "failure", "message": "Resume not found"}, 404

        resume_data = resume_docs[0].to_dict()
        resume_text = resume_data.get("extractedText", "")
        resume_id = resume_data.get("resumeId")

        if not resume_text:
            return {"status": "failure", "message": "Resume text not found"}, 422

        # 📄 Fetch job description
        job_docs = db.collection("jobOpenings").where(filter=FieldFilter("jobId", "==", job_id)).get()
        if not job_docs:
            return {"status": "failure", "message": "Job not found"}, 404

        job_data = job_docs[0].to_dict()
        job_text = flatten_job_description(job_data)

        # 🤖 LLM suggestion generation
        raw_suggestions = generate_improved_sections_with_llm(resume_text, job_text, matchingTerms)
        ats_feedback = generate_ats_score_and_improvements(resume_text, job_text, matchingTerms)

        # 🔍 Parse LLM suggestions safely
        suggestions = []
        try:
            if isinstance(raw_suggestions, str):
                parsed = json.loads(raw_suggestions)
                if isinstance(parsed, list):
                    suggestions = parsed
                elif isinstance(parsed, dict):
                    suggestions = [{"sectionName": k, "suggestion": v} for k, v in parsed.items()]
                else:
                    suggestions = [{"sectionName": "General", "suggestion": str(parsed)}]
            elif isinstance(raw_suggestions, dict):
                suggestions = [{"sectionName": k, "suggestion": v} for k, v in raw_suggestions.items()]
            elif isinstance(raw_suggestions, list):
                suggestions = raw_suggestions
            else:
                suggestions = [{"sectionName": "General", "suggestion": str(raw_suggestions)}]
        except json.JSONDecodeError:
            suggestions = [{"sectionName": "General", "suggestion": raw_suggestions}]

        return {
            "status": "success",
            "resumeId": resume_id,
            "suggestions": suggestions,
            "aiAtsScore": ats_feedback.get("atsScore", 0),
            "atsImprovements": ats_feedback.get("improvements", [])
        }, 200

    except Exception as e:
        print("❌ Error in generate_resume_suggestions:", str(e))
        return {"status": "failure", "message": "Failed to generate suggestions", "error": str(e)}, 500
