from flask import Blueprint, request, jsonify
from app.services.portfolio_generation_service import generate_portfolio_code


portfolio_generation_bp = Blueprint('portfolio_generation', __name__)

@portfolio_generation_bp.route('/generate_code', methods=['POST'])
def get_portfolio_code():    
    token = request.headers.get("Authorization")
    data = request.json
    print(data)

    if not token or not data or 'resumeName' not in data:
        return jsonify({
            "status": "failure",
            "message": "Missing token, resumeName"
        }), 400

    token = token.replace("Bearer ", "")
    response = generate_portfolio_code(token, data['resumeName'])
    return response

