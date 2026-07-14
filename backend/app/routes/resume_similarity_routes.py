# app/routes/resume_similarity_routes.py

from flask import Blueprint, request, jsonify
from app.services.resume_similarity_service import compare_resume_to_job, generate_resume_suggestions_from_token

resume_similarity_bp = Blueprint('resume_similarity', __name__)

@resume_similarity_bp.route('/resume', methods=['POST'])
def compare_resume_and_job():
    data = request.json

    required_fields = ['resumeId', 'resumeName', 'email', 'jobId']
    if not data or not all(field in data for field in required_fields):
        return jsonify({
            "status": "failure",
            "message": "Missing one or more required fields: resumeId, resumeName, email, jobId"
        }), 400

    response, status = compare_resume_to_job(
        data['resumeId'],
        data['resumeName'],
        data['email'],
        data['jobId']
    )

    return jsonify(response), status



@resume_similarity_bp.route('/suggestions', methods=['POST'])
def get_resume_suggestions():
    token = request.headers.get("Authorization")
    data = request.json

    if not token or not data or 'resumeName' not in data or 'jobId' not in data:
        return jsonify({
            "status": "failure",
            "message": "Missing token, resumeName, or jobId"
        }), 400

    token = token.replace("Bearer ", "")
    response, status = generate_resume_suggestions_from_token(token, data['resumeName'], data['jobId'])
    return jsonify(response), status