from flask import current_app
from app.services.token_service import verify_jwt_token
# from app.services.llm_service import generate_portfolio_from_resume
from app.services.openai_service import generate_portfolio_from_resume_openai


def generate_portfolio_code(token, resume_name):
    try:
        # 🔓 Decode token
        decoded = verify_jwt_token(token)
        email = decoded.get("email")
        if not email:
            return {"status": "failure", "message": "Invalid token"}, 401

        db = current_app.db

        # 📄 Get resume
        resume_docs = db.collection(f"resumes/{email}/{resume_name}").get()
        if not resume_docs:
            return {"status": "failure", "message": "Resume not found"}, 404

        resume_data = resume_docs[0].to_dict()
        resume_text = resume_data.get("extractedText", "")
        resume_id = resume_data.get("resumeId")

        if not resume_text:
            return {"status": "failure", "message": "Resume text not found"}, 422
        
        # print(resume_text)
        
        code = generate_portfolio_from_resume_openai(resume_text)
        # print(code)

       

        # ✅ Final response
        return code

    except Exception as e:
        print("❌ Error generating suggestions:", str(e))
        return {
            "status": "failure",
            "message": "Failed to generate suggestions",
            "error": str(e)
        }, 500
    