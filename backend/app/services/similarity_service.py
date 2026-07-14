from rank_bm25 import BM25Okapi
import re
from sentence_transformers import SentenceTransformer, util
embedder_model = SentenceTransformer("sentence-transformers/multi-qa-MiniLM-L6-cos-v1")
from sentence_transformers import SentenceTransformer, util

# ======= Setup =======



# Bias keywords for basic bias detection
bias_terms = ['he', 'she', 'him', 'her', 'manpower', 'chairman', 'man-made', 'blacklist', 'whitelist']

# ======= Helper Functions =======

def detect_bias_terms(text: str) -> list:
    """Detect basic biased terms in the resume text."""
    found_terms = [term for term in bias_terms if re.search(r'\b' + re.escape(term) + r'\b', text, re.IGNORECASE)]
    return found_terms

def split_sections(flat_text: str) -> dict:
    """Split resume text into sections based on common headings."""
    sections = {
        "skills": "",
        "experience": "",
        "education": ""
    }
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

def calculate_bm25_score(resume_text: str, job_text: str) -> float:
    corpus = [resume_text, job_text]
    tokenized_corpus = [doc.lower().split() for doc in corpus]
    bm25 = BM25Okapi(tokenized_corpus)
    scores = bm25.get_scores(tokenized_corpus[1])  # job description tokens
    resume_score = scores[0]
    normalized_score = min(100.0, (resume_score / max(scores)) * 100) if max(scores) > 0 else 0.0
    return normalized_score

def calculate_semantic_score(text1: str, text2: str) -> float:
    embeddings = embedder_model.encode([text1, text2], convert_to_tensor=True)
    similarity = util.cos_sim(embeddings[0], embeddings[1]).item()
    return similarity * 100

def compute_ats_score(resume_text: str, job_skills: list) -> tuple:
    """Compute an enhanced ATS score and basic feedback."""
    # Step 1: Section parsing
    sections = split_sections(resume_text)

    # Step 2: Weighted section matching
    weights = {
        "skills": 0.4,
        "experience": 0.4,
        "education": 0.2
    }
    total_score = 0

    for section_name, section_text in sections.items():
        if section_text.strip():
            semantic = calculate_semantic_score(section_text, " ".join(job_skills))
            bm25 = calculate_bm25_score(section_text, " ".join(job_skills))
            section_score = (0.6 * semantic) + (0.4 * bm25)
            total_score += weights[section_name] * section_score

    ats_score = round(total_score, 2)
    print("Sections:", sections)
    print("Job Skills:", job_skills)

    # Step 3: Bias detection
    bias_found = detect_bias_terms(resume_text)

    # Step 4: Feedback generation
    feedback = {
        "biasDetected": bias_found,
        "sectionsParsed": sections
    }

    return ats_score, feedback
