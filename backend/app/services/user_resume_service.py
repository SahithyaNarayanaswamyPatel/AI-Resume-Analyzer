import uuid
import datetime
from flask import current_app
from app.services.storage_service import upload_file_to_storage
from app.services.resume_service import (
    is_resume_parsable,
    extract_text_from_pdf,
    extract_text_from_docx
)
from app.services.token_service import verify_jwt_token
from google.cloud.firestore_v1.base_query import FieldFilter

def upload_user_resume(token, file, resume_name):
    try:
        decoded = verify_jwt_token(token)
        email = decoded.get("email")

        if not email:
            return {"status": "failure", "message": "Invalid token"}, 401

        filename = file.filename
        if not filename.lower().endswith(('.pdf', '.docx')):
            return {"status": "failure", "message": "Only PDF or DOCX allowed"}, 400

        db = current_app.db

        # ✅ Check if the resumeName already exists for this user
        existing_resumes = db.collection(f"resumes/{email}/{resume_name}").get()
        if existing_resumes:
            return {
                "status": "failure",
                "message": f"Resume name '{resume_name}' already exists. Choose a different name."
            }, 200

        # ✅ Check parsability
        if not is_resume_parsable(file.stream, filename):
            return {"status": "failure", "message": "Resume is not parsable"}, 422

        # ✅ Reset stream before extracting text
        file.stream.seek(0)
        extension = filename.lower().split('.')[-1]

        if extension == 'pdf':
            extracted_text = extract_text_from_pdf(file.stream)
        elif extension == 'docx':
            extracted_text = extract_text_from_docx(file.stream)
        else:
            extracted_text = ""

        # ✅ Reset stream again before uploading
        file.stream.seek(0)

        resume_id = str(uuid.uuid4())
        folder_path = f"resumes/{email}/{resume_name}/{resume_id}"

        # ✅ Upload the file to storage
        file_url, storage_path = upload_file_to_storage(file, filename, folder=folder_path)

        # ✅ Save to Firestore
        db.document(f"resumes/{email}/{resume_name}/{resume_id}").set({
            "email": email,
            "resumeName": resume_name,
            "resumeId": resume_id,
            "filename": filename,
            "url": file_url,
            "extractedText": extracted_text,
            "uploadedAt": datetime.datetime.utcnow()
        })

        # (Optional) Save a lightweight pointer in another collection
        db.collection('resume_storage').add({
            'email': email,
            'resumeUrl': file_url,
            'storagePath': storage_path,
            'filename': filename,
            'resume_name': resume_name,
            'uploadedAt': datetime.datetime.utcnow()
        })

        return {
            'status': 'success',
            'message': 'Resume uploaded successfully',
            'resumeUrl': file_url,
            'resumeName': resume_name,
            'resumeId': resume_id
        }, 201

    except Exception as e:
        print("❌ Resume upload error:", str(e))
        return {
            "status": "failure",
            "message": "Resume upload failed",
            "error": str(e)
        }, 500
