from flask import current_app
from google.cloud.firestore_v1.base_query import FieldFilter
from datetime import datetime
from app.services.token_service import verify_jwt_token
from google.cloud import firestore

def apply_for_job(token, job_id, resume_name, resume_id):
    try:
        decoded = verify_jwt_token(token)
        email = decoded.get("email")

        if not email:
            return {"status": "failure", "message": "Unauthorized"}, 403

        db = current_app.db

        # 🔍 Get user ID from users collection
        user_docs = db.collection("users").where(
            filter=FieldFilter("email", "==", email)
        ).get()

        if not user_docs:
            return {"status": "failure", "message": "User not found"}, 404

        user_doc = user_docs[0]
        user_id = user_doc.id

        # 🔍 Get job info
        job_docs = db.collection("jobOpenings").where(
            filter=FieldFilter("jobId", "==", job_id)
        ).get()

        if not job_docs:
            return {"status": "failure", "message": "Job not found"}, 404

        job = job_docs[0].to_dict()
        company = job.get("companyName")

        if not company:
            return {"status": "failure", "message": "Company name missing in job"}, 422

        # 🔍 Check if already applied
        existing_apps = db.collection("Applications").document(company).collection(job_id)\
            .where(filter=FieldFilter("userId", "==", user_id)).get()

        if existing_apps:
            existing_app_id = existing_apps[0].id
            return {
                "status": "failure",
                "message": "Already applied to this job",
                "applicationId": existing_app_id
            }, 201

        # 🔍 Fetch analysis data
        doc_ref = db.collection("analysis")\
            .document(job_id)\
            .collection(email)\
            .document("analysisData")
        doc = doc_ref.get()

        analysis_data = doc.to_dict() if doc.exists else None

        # ✅ Prepare analysis status object
        if analysis_data:
            analysis_status = {
                "status": "completed",
                "similarityScore": analysis_data.get("similarityScore", 0),
                "atsScore": analysis_data.get("atsScore", 0),
                "jobRelevantScore": analysis_data.get("questionnaireAnalysis", {}).get("evaluation", {}).get("jobRelevantScore", 0)
            }
        else:
            analysis_status = {
                "status": "pending"
            }

        # ✅ Store new application
        application_data = {
            "userId": user_id,
            "email": email,
            "resumeName": resume_name,
            "resumeId": resume_id,
            "analysis": analysis_status,
            "appliedAt": datetime.utcnow()
        }

        application_ref = db.collection("Applications").document(company).collection(job_id).document()
        application_ref.set(application_data)

        application_id = application_ref.id

        # ✅ Update user's applications array
        db.collection("users").document(user_id).update({
            "applications": firestore.ArrayUnion([{
                "applicationId": application_id,
                "companyName": company,
                "jobId": job_id
            }])
        })

        return {
            "status": "success",
            "message": f"Application submitted to {company} for job {job_id}",
            "applicationId": application_id
        }, 201

    except Exception as e:
        print("❌ Error applying for job:", str(e))
        return {
            "status": "failure",
            "message": "Failed to apply for job",
            "error": str(e)
        }, 500




def get_all_admin_applications(token):
    try:
        decoded = verify_jwt_token(token)
        role = decoded.get("role")
        email = decoded.get("email")

        if role != "admin":
            return {"status": "failure", "message": "Unauthorized"}, 403

        db = current_app.db

        # 🔍 Get all jobs posted by this admin
        job_docs = db.collection("jobOpenings").where(
            filter=FieldFilter("createdBy", "==", email)
        ).get()

        all_applications = []

        for job_doc in job_docs:
            job = job_doc.to_dict()
            job_id = job.get("jobId")
            company = job.get("companyName")
            job_title = job.get("jobTitle")

            if not job_id or not company:
                continue

            apps_query = db.collection("Applications").document(company).collection(job_id).get()
            applications_list = []

            for app in apps_query:
                app_data = app.to_dict()
                app_data["applicationId"] = app.id
                applications_list.append(app_data)

            all_applications.append({
                "jobId": job_id,
                "jobTitle": job_title,
                "companyName": company,
                "applications": applications_list
            })

        return {
            "status": "success",
            "applications": all_applications
        }, 200

    except Exception as e:
        print("❌ Error fetching applications:", str(e))
        return {
            "status": "failure",
            "message": "Could not fetch applications",
            "error": str(e)
        }, 500
    

def get_all_applications_by_job_id(token, job_id):
    try:
        decoded = verify_jwt_token(token)
        role = decoded.get("role")
        email = decoded.get("email")

        if role != "admin":
            return {"status": "failure", "message": "Unauthorized"}, 403

        db = current_app.db

        # 🔍 Fetch job to verify ownership
        job_docs = db.collection("jobOpenings").where(
            filter=FieldFilter("jobId", "==", job_id)
        ).get()

        if not job_docs:
            return {"status": "failure", "message": "Job not found"}, 404

        job = job_docs[0].to_dict()

        if job.get("createdBy") != email:
            return {"status": "failure", "message": "Access denied to this job"}, 403

        company = job.get("companyName")
        job_title = job.get("jobTitle")

        if not company:
            return {"status": "failure", "message": "Company name missing"}, 422

        # ✅ Get all applications under this job
        apps = db.collection("Applications").document(company).collection(job_id).get()
        applications_list = []

        for doc in apps:
            app_data = doc.to_dict()
            app_data["applicationId"] = doc.id
            applications_list.append(app_data)

        return {
            "status": "success",
            "message": f"Applications for job {job_id} fetched successfully",
            "jobId": job_id,
            "jobTitle": job_title,
            "companyName": company,
            "applications": applications_list
        }, 200

    except Exception as e:
        print("❌ Error in get_all_applications_by_job_id:", str(e))
        return {
            "status": "failure",
            "message": "Could not fetch applications",
            "error": str(e)
        }, 500