# app/routes/admin_resume_routes.py

from flask import Blueprint, request, jsonify
from app.services.admin_resume_service import get_resume_url_admin

admin_resume_bp = Blueprint('admin_resume', __name__)

@admin_resume_bp.route('/get-resume-link', methods=['GET'])
def fetch_resume_link_admin():
    token = request.headers.get("Authorization")
    email = request.args.get("email")
    resume_name = request.args.get("resumeName")
    resume_id = request.args.get("resumeId")

    # ✅ Validate all required parameters
    if not token or not email or not resume_name or not resume_id:
        return jsonify({
            "status": "failure",
            "message": "Token, email, resumeName, and resumeId are required"
        }), 400

    # ✅ Remove "Bearer " prefix from token
    token = token.replace("Bearer ", "")

    # ✅ Call service to fetch resume URL
    response, status = get_resume_url_admin(token, email, resume_name, resume_id)

    return jsonify(response), status
