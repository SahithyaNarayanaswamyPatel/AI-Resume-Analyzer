from flask import Blueprint, request, jsonify, current_app
from app.services.auth_service import register_user, login_user

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    response, status = register_user(data['email'], data['password'])
    return jsonify(response), status

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    response, status = login_user(data['email'], data['password'])
    return jsonify(response), status

@auth_bp.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "Health is Wealth"}), 200

@auth_bp.route('/test-write', methods=['GET'])
def test_write():
    try:
        print("📡 /test-write endpoint hit")
        db = current_app.db
        doc_ref = db.collection("debug").add({"test": "ping"})
        print("📄 Document created:", doc_ref[1].id)
        return jsonify({
            "status": "success",
            "message": "Write success",
            "doc_id": doc_ref[1].id
        }), 200
    except Exception as e:
        print("❌ Firestore test write failed:", str(e))
        return jsonify({
            "status": "failure",
            "message": "Firestore test write failed",
            "error": str(e)
        }), 500
