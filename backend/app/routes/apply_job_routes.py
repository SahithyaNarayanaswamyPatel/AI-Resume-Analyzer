# app/routes/apply_job_routes.py

from flask import Blueprint, request, jsonify
from app.services.apply_job_service import apply_for_job, get_all_admin_applications, get_all_applications_by_job_id

apply_job_bp = Blueprint('apply_job', __name__)

@apply_job_bp.route('/apply', methods=['POST'])
def apply_job():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    data = request.json

    if not token or not all(k in data for k in ['jobId', 'resumeName', 'resumeId']):
        return jsonify({
            "status": "failure",
            "message": "Missing token or required fields"
        }), 400

    response, status = apply_for_job(
        token,
        data['jobId'],
        data['resumeName'],
        data['resumeId']
    )
    return jsonify(response), status

@apply_job_bp.route("/getAllApplications", methods=["GET"])
def get_all_applications():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token:
        return jsonify({"status": "failure", "message": "Missing token"}), 400

    response, status = get_all_admin_applications(token)
    return jsonify(response), status

@apply_job_bp.route("/getApplicationsByJobId/<jobId>", methods=["GET"])
def get_applications_by_job_id(jobId):
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token:
        return jsonify({"status": "failure", "message": "Missing token"}), 400

    response, status = get_all_applications_by_job_id(token, jobId)
    return jsonify(response), status