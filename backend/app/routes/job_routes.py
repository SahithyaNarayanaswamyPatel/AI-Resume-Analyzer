# app/routes/job_routes.py

from flask import Blueprint, request, jsonify
from app.services.job_service import add_job_opening, get_all_job_openings, get_job_details_by_id, get_jobs_by_admin

job_bp = Blueprint('job', __name__)

@job_bp.route('/add-job', methods=['POST'])
def create_job():
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({
            "status": "failure",
            "message": "Missing access token"
        }), 401

    job_data = request.json
    response, status = add_job_opening(token, job_data)
    return jsonify(response), status

@job_bp.route('/all-jobs', methods=['GET'])
def get_all_jobs():
    token = request.headers.get("Authorization")

    if not token:
        return jsonify({
            "status": "failure",
            "message": "Authorization token is required"
        }), 401

    response, status = get_all_job_openings(token)
    return jsonify(response), status

@job_bp.route('/get-job/<job_id>', methods=['GET'])
def get_job_by_id(job_id):
    token = request.headers.get("Authorization")

    if not token:
        return jsonify({
            "status": "failure",
            "message": "Authorization token is required"
        }), 401

    response, status = get_job_details_by_id(token, job_id)
    return jsonify(response), status

@job_bp.route('/get-jobs', methods=['GET'])
def get_jobs_admin():
    token = request.headers.get("Authorization")

    if not token:
        return jsonify({
            "status": "failure",
            "message": "Authorization token is required"
        }), 401

    response, status = get_jobs_by_admin(token)
    return jsonify(response), status