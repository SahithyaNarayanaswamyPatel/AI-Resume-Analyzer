# app/routes/analysis_routes.py

from flask import Blueprint, request, jsonify
from app.services.analysis_service import get_analysis_details

analysis_bp = Blueprint('analysis', __name__)

@analysis_bp.route('/get-analysis-details', methods=['GET'])
def fetch_analysis_details():
    token = request.headers.get("Authorization")
    job_id = request.args.get('jobId')
    email = request.args.get('email')
    # resume_id = request.args.get('resume_id')

    if not token or not job_id or not email:
        return jsonify({
            "status": "failure",
            "message": "Missing token, jobId, or email"
        }), 400

    token = token.replace("Bearer ", "")
    response, status = get_analysis_details(token, job_id, email)
    return jsonify(response), status
