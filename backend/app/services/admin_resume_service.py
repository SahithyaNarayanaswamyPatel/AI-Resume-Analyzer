# app/services/admin_resume_service.py

from flask import current_app
from app.services.token_service import verify_jwt_token

def get_resume_url_admin(token, email, resume_name, resume_id):
    try:
        # 🔐 Verify token
        decoded = verify_jwt_token(token)
        role = decoded.get("role")

        if role != "admin":
            return {"status": "failure", "message": "Unauthorized: Admin access required"}, 403

        db = current_app.db

        # ✅ CORRECT path traversal
        doc_ref = (
            db.collection("resumes")
              .document(email)
              .collection(resume_name)
              .document(resume_id)
        )

        doc = doc_ref.get()

        if not doc.exists:
            return {"status": "failure", "message": "Resume not found"}, 404

        resume_data = doc.to_dict()
        resume_url = resume_data.get("url")

        if not resume_url:
            return {"status": "failure", "message": "Resume URL missing"}, 422

        return {
            "status": "success",
            "message": "Resume link fetched successfully",
            "resumeUrl": resume_url
        }, 200

    except Exception as e:
        print("❌ Admin fetch resume URL error:", str(e))
        return {
            "status": "failure",
            "message": "Failed to fetch resume link",
            "error": str(e)
        }, 500
