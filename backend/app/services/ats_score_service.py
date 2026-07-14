# app/services/ats_score_service.py

import re

ACTION_VERBS = [
    "developed", "led", "designed", "implemented", "managed",
    "created", "improved", "increased", "reduced", "initiated"
]

def compute_ats_score(resume_text, job_skills):
    feedback = []
    total_score = 0

    resume_text_lower = resume_text.lower()
    total_possible = 100

    # 1️⃣ Section Presence (20 points)
    section_score = 0
    sections = ["education", "experience", "skills", "certifications", "contact"]
    for section in sections:
        if section in resume_text_lower:
            section_score += 4  # 5 sections x 4 = 20
    if section_score < 20:
        feedback.append("Missing some important sections like Education, Skills or Experience.")

    total_score += section_score

    # 2️⃣ Skills Match (30 points)
    skill_score = 0
    matched_skills = []
    for skill in job_skills:
        if skill.lower() in resume_text_lower:
            skill_score += 3  # 10 skills = 30
            matched_skills.append(skill)
    if skill_score == 0:
        feedback.append("Resume lacks required job-related skills.")
    else:
        feedback.append(f"Matched skills: {', '.join(matched_skills)}")

    total_score += min(skill_score, 30)

    # 3️⃣ Formatting (20 points)
    formatting_score = 0
    if re.search(r"(\n|\r|\r\n)", resume_text):
        formatting_score += 10
    if re.search(r"(\•|\-|\*)", resume_text):
        formatting_score += 10
    if formatting_score < 20:
        feedback.append("Resume formatting could be improved with bullet points and clear separation.")
    total_score += formatting_score

    # 4️⃣ Action Verbs (20 points)
    action_verb_score = 0
    for verb in ACTION_VERBS:
        if verb in resume_text_lower:
            action_verb_score += 2  # 10 verbs x 2 = 20
    if action_verb_score < 10:
        feedback.append("Use more action-driven words like 'Developed', 'Managed', etc.")
    total_score += min(action_verb_score, 20)

    # 5️⃣ Cleanliness (10 points)
    # Simplified: assume > 1000 words = too long
    cleanliness_score = 10
    word_count = len(resume_text.split())
    if word_count > 1000:
        cleanliness_score -= 5
        feedback.append("Resume may be too lengthy. Keep it concise (1-2 pages).")
    total_score += cleanliness_score

    # ✅ Final normalized score
    ats_score = round((total_score / total_possible) * 100, 2)

    return ats_score, feedback
