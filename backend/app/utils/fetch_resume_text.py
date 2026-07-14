# app/utils/resume_utils.py

from flask import current_app

def fetch_resume_text(email: str, resume_name: str, resume_id: str):
    """
    Fetch extracted resume text from Firestore.

    Firestore Path: resumes/{email}/{resume_name}/{resume_id}
    """

    try:
        db = current_app.db

        # 🛠 List all documents in the resumeName collection
        print(email, resume_name, resume_id)
        resumes_collection = db.collection("resumes").document(email).collection(resume_name)
        resumes_query = resumes_collection.get()

        for doc in resumes_query:
            if doc.id.strip() == resume_id.strip():  # 🛡️ Safe comparison
                resume_data = doc.to_dict()
                extracted_text = resume_data.get("extractedText", "")
                if not extracted_text:
                    return None, "Resume text is empty"
                return extracted_text, None

        # If no match found
        return None, "Resume not found"

    except Exception as e:
        print("❌ Error fetching resume text:", str(e))
        return None, str(e)
