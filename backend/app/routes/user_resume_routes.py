# app/routes/user_resume_routes.py

from flask import Blueprint, request, jsonify
from app.services.user_resume_service import upload_user_resume

user_resume_bp = Blueprint('user_resume', __name__)

@user_resume_bp.route('/user/upload-resume', methods=['POST'])
def upload_resume():
    token = request.headers.get("Authorization")
    file = request.files.get("resume")
    resume_name = request.form.get("resumeName")

    if not token or not file or not resume_name:
        return jsonify({
            "status": "failure",
            "message": "Missing token, resume file, or resume name"
        }), 400

    response, status = upload_user_resume(token, file, resume_name)
    return jsonify(response), status
