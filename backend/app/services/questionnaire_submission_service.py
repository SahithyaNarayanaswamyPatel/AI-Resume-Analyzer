# app/services/questionnaire_submission_service.py
from flask import current_app
from google.cloud.firestore_v1.base_query import FieldFilter
from app.services.token_service import verify_jwt_token
from app.services.llm_service import evaluate_answers_with_resume
from app.utils.fetch_resume_text import fetch_resume_text
from datetime import datetime

def submit_questionnaire_answers(token, job_id, answers, resume_name, resume_id):
    try:
        # 🔓 Verify token
        decoded = verify_jwt_token(token)
        role = decoded.get("role")
        email = decoded.get("email")

        if role not in ["user", "admin"]:
            return {"status": "failure", "message": "Unauthorized"}, 403

        if not isinstance(answers, list) or not answers:
            return {"status": "failure", "message": "Answers must be a non-empty list"}, 400

        db = current_app.db

        # 🔍 Fetch job details
        job_docs = db.collection("jobOpenings").where(
            filter=FieldFilter("jobId", "==", job_id)
        ).get()

        if not job_docs:
            return {"status": "failure", "message": "Job not found"}, 404

        job_data = job_docs[0].to_dict()
        job_text_parts = [
            job_data.get("description", ""),
            job_data.get("jobTitle", ""),
            job_data.get("jobRole", ""),
            job_data.get("skills", []),
            job_data.get("education", ""),
            job_data.get("exp", "")
        ]
        job_text = " ".join(map(str, job_text_parts))

        # 📄 Fetch resume text properly using utility
        resume_text, fetch_error = fetch_resume_text(email, resume_id, resume_name)
        if fetch_error:
            return {"status": "failure", "message": fetch_error}, 404

        # 🧠 Generate LLM evaluation using resume + answers
        evaluation_result = evaluate_answers_with_resume(resume_text, answers, job_text)
        # print(evaluation_result)
        # 📦 Store submission in questionnaireSubmissions
        submission_ref = db.collection("questionnaireSubmissions")\
            .document(job_id)\
            .collection(email)\
            .document(f"{resume_name}-{resume_id}")

        submission_ref.set({
            "email": email,
            "jobId": job_id,
            "resumeName": resume_name,
            "resumeId": resume_id,
            "submittedAt": datetime.utcnow(),
            "answers": answers
        })

        # 📦 Update Analysis collection cleanly
        analysis_ref = db.collection("analysis")\
            .document(job_id)\
            .collection(email)\
            .document("analysisData")

        analysis_ref.set({
            "questionnaireAnalysis": {
                "submittedAt": datetime.utcnow(),
                "answers": answers,
                "evaluation": evaluation_result
            }
        }, merge=True)

        return {
            "status": "success",
            "message": "Questionnaire answers submitted, evaluated, and analysis updated successfully"
        }, 201

    except Exception as e:
        print("❌ Error submitting questionnaire answers:", str(e))
        return {
            "status": "failure",
            "message": "Failed to submit questionnaire answers",
            "error": str(e)
        }, 500
