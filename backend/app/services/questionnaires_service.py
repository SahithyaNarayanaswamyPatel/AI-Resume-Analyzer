# app/services/questionnaires_service.py

from flask import current_app
from google.cloud.firestore_v1.base_query import FieldFilter
from app.services.token_service import verify_jwt_token
from app.services.llm_service import generate_questions_from_topics

def generate_questionnaires(token, job_id, resume_id, resume_name):
    try:
        decoded = verify_jwt_token(token)
        role = decoded.get("role")
        if role not in ["user", "admin"]:
            return {"status": "failure", "message": "Unauthorized"}, 403

        db = current_app.db

        job_docs = db.collection("jobOpenings").where(
            filter=FieldFilter("jobId", "==", job_id)
        ).get()

        if not job_docs:
            return {"status": "failure", "message": "Job not found"}, 404

        job_data = job_docs[0].to_dict()
        questionnaire_focus = job_data.get("questionnaireFocus", [])

        if not questionnaire_focus:
            return {"status": "failure", "message": "No questionnaireFocus available"}, 422
        
        # Can add resume text

        # 🔥 Use LLM helper
        questions = generate_questions_from_topics(questionnaire_focus)

        return {
            "status": "success",
            "message": "Questionnaires generated successfully",
            "questions": questions,
            'resume_id' : resume_id,
            "resumeName" : resume_name
        }, 200

    except Exception as e:
        print("❌ Error generating questionnaires:", str(e))
        return {
            "status": "failure",
            "message": "Failed to generate interview questions",
            "error": str(e)
        }, 500
