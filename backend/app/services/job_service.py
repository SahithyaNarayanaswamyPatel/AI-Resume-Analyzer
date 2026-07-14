# app/services/job_service.py

import datetime
import uuid
import random
from flask import current_app
from google.cloud import firestore
from app.services.token_service import verify_jwt_token
from google.cloud.firestore_v1.base_query import FieldFilter

funny_words = [
    "ninjaturtle", "octopus", "honeybadger", "koala", "panda", "unicorn", "llama", "dolphin", "tiger", "aj"
]

def generate_job_id(company_name):
    word = random.choice(funny_words)
    return f"{company_name.upper()}-{word}"

def add_job_opening(token, job_data):
    try:
        # 🔐 Validate token
        decoded = verify_jwt_token(token)
        if decoded.get("role") != "admin":
            return {
                "status": "failure",
                "message": "Unauthorized: Admin access required"
            }, 403

        db = current_app.db

        company_name = job_data.get("companyName")
        if not company_name:
            return {
                "status": "failure",
                "message": "Missing companyName"
            }, 400

        job_id = generate_job_id(company_name)

        # Format fields
        job_data['skills'] = [s.upper() for s in job_data.get("skills", [])]
        job_data['questionnaireFocus'] = [q.upper() for q in job_data.get("questionnaireFocus", [])]

        job_data.update({
            "jobId": job_id,
            "createdBy": decoded["email"],
            "createdAt": datetime.datetime.utcnow()
        })

        db.collection("jobOpenings").add(job_data)

        return {
            "status": "success",
            "message": "Job opening created successfully",
            "jobId": job_id
        }, 201

    except Exception as e:
        print("❌ Error adding job:", str(e))
        return {
            "status": "failure",
            "message": "Job creation failed",
            "error": str(e)
        }, 500
    

def get_all_job_openings(token):
    try:
        decoded = verify_jwt_token(token)
        role = decoded.get("role")

        if role not in ["admin", "user"]:
            return {
                "status": "failure",
                "message": "Unauthorized: Invalid role"
            }, 403

        db = current_app.db
        jobs = db.collection("jobOpenings").order_by("createdAt", direction=firestore.Query.DESCENDING).stream()

        job_list = []
        for doc in jobs:
            job = doc.to_dict()

            job_list.append({
                "jobId": job.get("jobId"),
                "jobTitle": job.get("jobTitle"),
                "jobRole": job.get("jobRole"),
                "companyName": job.get("companyName"),
                "companyType": job.get("companyType"),
                "pay": job.get("pay"),
                "exp": job.get("exp"),
                "deadline": job.get("deadline"),
                "description": job.get("description"),
                "education": job.get("education"),
                "skills": job.get("skills"),
                "jobType": job.get("jobType"),
                "createdAt": job.get("createdAt"),
                "createdBy": job.get("createdBy"),
                # ❌ DO NOT include questionnaireFocus
            })

        return {
            "status": "success",
            "message": "Jobs fetched successfully",
            "jobs": job_list
        }, 200

    except Exception as e:
        print("❌ Error fetching job listings:", str(e))
        return {
            "status": "failure",
            "message": "Unable to fetch job listings",
            "error": str(e)
        }, 500
    

def get_job_details_by_id(token, job_id):
    try:
        decoded = verify_jwt_token(token)
        role = decoded.get("role")

        if role not in ["admin", "user"]:
            return {
                "status": "failure",
                "message": "Unauthorized: Invalid role"
            }, 403

        db = current_app.db
        job_docs = db.collection("jobOpenings").where(
            filter=FieldFilter("jobId", "==", job_id)
        ).get()

        if not job_docs:
            return {
                "status": "failure",
                "message": "Job not found"
            }, 404

        job = job_docs[0].to_dict()

        # Only return questionnaireFocus if admin
        if role != "admin":
            job.pop("questionnaireFocus", None)

        return {
            "status": "success",
            "message": "Job fetched successfully",
            "job": job
        }, 200

    except Exception as e:
        print("❌ Error fetching job by ID:", str(e))
        return {
            "status": "failure",
            "message": "Unable to fetch job",
            "error": str(e)
        }, 500

def get_jobs_by_admin(token):
    try:
        decoded = verify_jwt_token(token)
        email = decoded.get("email")
        role = decoded.get("role")

        if role != "admin":
            return {"status": "failure", "message": "Unauthorized"}, 403

        db = current_app.db

        job_docs = db.collection("jobOpenings").where(
            filter=FieldFilter("createdBy", "==", email)
        ).stream()

        jobs = [doc.to_dict() for doc in job_docs]

        return {
            "status": "success",
            "message": "Jobs fetched successfully",
            "jobs": jobs
        }, 200

    except Exception as e:
        print("❌ Error fetching jobs by admin:", str(e))
        return {
            "status": "failure",
            "message": "Failed to fetch jobs",
            "error": str(e)
        }, 500
