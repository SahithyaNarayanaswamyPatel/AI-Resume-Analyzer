# app/routes/admin_auth_routes.py

from flask import Blueprint, request, jsonify
from app.services.admin_auth_service import login_admin, register_admin

admin_auth_bp = Blueprint('admin_auth', __name__)

@admin_auth_bp.route('/admin/login', methods=['POST'])
def admin_login():
    data = request.json
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({
            'status': 'failure',
            'message': 'Email and password are required'
        }), 400

    response, status = login_admin(data['email'], data['password'])
    return jsonify(response), status


@admin_auth_bp.route('/admin/register', methods=['POST'])
def admin_register():
    data = request.json
    required_fields = ['name', 'email', 'designation', 'company', 'password']

    if not data or not all(field in data for field in required_fields):
        return jsonify({
            'status': 'failure',
            'message': 'Name, email, designation, company and password are required'
        }), 400

    response, status = register_admin(
        data['name'],
        data['email'],
        data['designation'],
        data['company'],
        data['password']
    )
    return jsonify(response), status
