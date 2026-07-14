import os
import requests
import pandas as pd
from openai import OpenAI
import json
from docx import Document
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

# === Configuration ===
LOGIN_URL = os.getenv("LOGIN_URL", "http://localhost:8001/api/auth/login")
UPLOAD_URL = os.getenv("UPLOAD_URL", "http://localhost:8001/api/resume/user/upload-resume")
SIMILARITY_URL = os.getenv("SIMILARITY_URL", "http://localhost:8001/api/similarity/resume")
SUGGESTIONS_URL = os.getenv("SUGGESTIONS_URL", "http://localhost:8001/api/similarity/suggestions")

RESUME_FOLDER = os.getenv("RESUME_FOLDER", "./resumes")
UPDATED_RESUME_FOLDER = os.getenv("UPDATED_RESUME_FOLDER", "./UpdatedResumes")
OUTPUT_XLSX = os.getenv("OUTPUT_XLSX", "resume_similarity_results-2.xlsx")

EMAIL = os.getenv("TEST_EMAIL")
PASSWORD = os.getenv("TEST_PASSWORD")
JOB_ID = os.getenv("TEST_JOB_ID", "OVGU")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

if not OPENAI_API_KEY:
    raise RuntimeError("OPENAI_API_KEY not found. Add it to your local .env file.")

client = OpenAI(api_key=OPENAI_API_KEY)

# === Utility Functions ===
def login(email, password):
    response = requests.post(LOGIN_URL, json={"email": email, "password": password})
    if response.status_code == 200 and response.json().get("status") == "success":
        print("✅ Logged in successfully.")
        return response.json()["accessToken"]
    else:
        print("❌ Login failed:", response.text)
        return None

def upload_resume(filepath, resume_name, token):
    headers = {"Authorization": token}
    with open(filepath, "rb") as file:
        files = {"resume": (os.path.basename(filepath), file)}
        data = {"resumeName": resume_name}
        response = requests.post(UPLOAD_URL, headers=headers, files=files, data=data)
        return response.json()

def get_similarity_score(token, resume_id, resume_name, email, job_id):
    headers = {"Authorization": token, "Content-Type": "application/json"}
    body = {"resumeId": resume_id, "resumeName": resume_name, "email": email, "jobId": job_id}
    response = requests.post(SIMILARITY_URL, headers=headers, json=body)
    return response.json()

def get_llm_suggestions(token, resume_name, job_id):
    headers = {"Authorization": token}
    body = {"resumeName": resume_name, "jobId": job_id}
    response = requests.post(SUGGESTIONS_URL, headers=headers, json=body)
    return response.json()

def extract_text_from_docx(docx_path):
    doc = Document(docx_path)
    return "\n".join([para.text for para in doc.paragraphs])

def apply_suggestions_with_openai(resume_text, suggestions):
    prompt = f"""
You are an expert resume editor. Given the resume text and the improvement suggestions,
rewrite the resume accordingly and return the updated version. Keep formatting clean.
Do not return anything extra. 
do not hallucinate and give random set of texts
Resume:
\"\"\"{resume_text}\"\"\"

Suggestions:
{json.dumps(suggestions)}

Updated Resume:
"""
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.5
    )
    print(response.choices[0].message.content)
    return response.choices[0].message.content

def save_text_to_docx(text, output_path):
    doc = Document()
    for line in text.split("\n"):
        doc.add_paragraph(line)
    doc.save(output_path)

def append_to_excel(new_rows, path):
    df_new = pd.DataFrame(new_rows)
    df_new['matchingTerms'] = df_new['matchingTerms'].apply(lambda x: ', '.join(x))
    df_new['missingTerms'] = df_new['missingTerms'].apply(lambda x: ', '.join(x))

    # ✅ Add improvement metrics
    df_new['similarity_diff'] = df_new['updated_similarityScore'] - df_new['original_similarityScore']
    df_new['ats_score_diff'] = df_new['updated_final_ats_score'] - df_new['original_final_ats_score']

    if os.path.exists(path):
        df_existing = pd.read_excel(path)
        df_combined = pd.concat([df_existing, df_new], ignore_index=True)
    else:
        df_combined = df_new

    df_combined.to_excel(path, index=False)
    print(f"📄 Results saved to {path}")

# === Main Execution ===
def main():
    Path(UPDATED_RESUME_FOLDER).mkdir(exist_ok=True)
    token = login(EMAIL, PASSWORD)
    if not token:
        return

    results = []

    for filename in os.listdir(RESUME_FOLDER):
        if filename.endswith((".docx", ".pdf")):
            filepath = os.path.join(RESUME_FOLDER, filename)
            resume_name = os.path.splitext(filename)[0] + "D"

            print(f"\n📄 Processing: {filename}")
            upload_result = upload_resume(filepath, resume_name, token)

            if upload_result.get("status") == "success":
                resume_id = upload_result["resumeId"]
                print(f"✅ Uploaded. Resume ID: {resume_id}")

                score_result = get_similarity_score(token, resume_id, resume_name, EMAIL, JOB_ID)
                if score_result.get("status") == "success":
                    print(f"📊 Initial Similarity Score: {score_result['similarityScore']}%")
                    ats = score_result.get("atsScore", {})

                    # === Enhance and Recompute ===
                    if filename.endswith(".docx"):
                        suggestions = get_llm_suggestions(token, resume_name, JOB_ID).get("suggestions", [])
                        original_text = extract_text_from_docx(filepath)
                        enhanced_text = apply_suggestions_with_openai(original_text, suggestions)

                        updated_path = os.path.join(UPDATED_RESUME_FOLDER, f"{resume_name}_updated.docx")
                        save_text_to_docx(enhanced_text, updated_path)
                        print(f"💾 Updated resume saved to {updated_path}")

                        upload_updated = upload_resume(updated_path, resume_name + "_updated", token)
                        new_resume_id = upload_updated.get("resumeId")

                        if new_resume_id:
                            new_score_result = get_similarity_score(token, new_resume_id, resume_name + "_updated", EMAIL, JOB_ID)
                            print(f"✅ Updated Similarity Score: {new_score_result.get('similarityScore')}%")

                            ats_new = new_score_result.get("atsScore", {})
                            results.append({
                                "resumeName": resume_name + "_updated",
                                "email": EMAIL,
                                "original_resumeId": resume_id,
                                "original_similarityScore": score_result.get("similarityScore"),
                                "original_final_ats_score": ats.get("final_ats_score"),
                                "original_semantic_similarity_score" : ats.get("semantic_similarity_score"),
                                "original_keyword_match_score" : ats.get("keyword_match_score"),
                                "updated_resumeId": new_resume_id,
                                "updated_similarityScore": new_score_result.get("similarityScore"),
                                "updated_final_ats_score": ats_new.get("final_ats_score"),
                                "updated_keyword_match_score": ats_new.get("keyword_match_score"),
                                "updated_semantic_similarity_score": ats_new.get("semantic_similarity_score"),
                                "matchingTerms": new_score_result.get("matchingTerms", []),
                                "missingTerms": new_score_result.get("missingTerms", []),
                                "status": new_score_result.get("status")
                            })

                else:
                    print("❌ Similarity score error:", score_result)
            else:
                print("❌ Upload failed:", upload_result)

    if results:
        append_to_excel(results, OUTPUT_XLSX)

if __name__ == "__main__":
    main()
