from flask import Blueprint, request, jsonify
from app.services.questionnaires_service import generate_questionnaires
from app.services.questionnaire_submission_service import submit_questionnaire_answers


questionnaires_bp = Blueprint('questionnaires_generation', __name__)

@questionnaires_bp.route('/generate_questionnaires', methods=['POST'])
def generate_questionnaires_route():    
    token = request.headers.get("Authorization")
    data = request.json
    print(data)

    if not token or not data or 'jobId' not in data or 'resumeName' not in data or 'resume_id' not in data:
        return jsonify({
            "status": "failure",
            "message": "Missing token, jobId, resumeName, or resume_id"
        }), 400

    token = token.replace("Bearer ", "")
    response, status = generate_questionnaires(token, data['jobId'], data['resume_id'], data['resumeName'])
    return jsonify(response), status

@questionnaires_bp.route('/submit_questionnaires', methods=['POST'])
def submit_answers():    
    token = request.headers.get("Authorization")
    data = request.json
    print(data)

    if not token or not data or 'jobId' not in data or 'resume_name' not in data or 'resume_id' not in data:
        return jsonify({
            "status": "failure",
            "message": "Missing token, resume-name or resume_id"
        }), 400

    token = token.replace("Bearer ", "")
    response, status = submit_questionnaire_answers(token, data['jobId'], data['answers'], data['resume_id'], data['resume_name'])
    return jsonify(response), status

