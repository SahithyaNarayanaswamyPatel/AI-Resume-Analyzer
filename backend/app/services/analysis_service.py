# app/services/analysis_service.py

from flask import current_app
from app.services.token_service import verify_jwt_token
from google.cloud.firestore_v1.base_query import FieldFilter

def get_analysis_details(token, job_id, email):
    try:
        # 🔓 Decode token
        decoded = verify_jwt_token(token)
        role = decoded.get("role")

        if role not in ["user", "admin"]:
            return {
                "status": "failure",
                "message": "Unauthorized: Only users or admins allowed"
            }, 403

        db = current_app.db

        # 📍 Firestore path:
        # analysis/{jobId}/{email}/{resumeName}/analysisData
        doc_ref = db.collection("analysis")\
            .document(job_id)\
            .collection(email)\
            .document("analysisData")

        doc = doc_ref.get()
        if not doc.exists:
            return {
                "status": "failure",
                "message": "Analysis data not found"
            }, 404

        analysis_data = doc.to_dict()

        return {
            "status": "success",
            "message": "Analysis data fetched successfully",
            "analysisData": analysis_data
        }, 200

    except Exception as e:
        print("❌ Error fetching analysis details:", str(e))
        return {
            "status": "failure",
            "message": "Failed to fetch analysis details",
            "error": str(e)
        }, 500
