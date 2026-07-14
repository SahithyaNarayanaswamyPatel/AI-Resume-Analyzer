# app/services/admin_auth_service.py

from flask import current_app
from werkzeug.security import generate_password_hash, check_password_hash
from google.cloud.firestore_v1.base_query import FieldFilter
from app.services.token_service import generate_access_token
import datetime

def register_admin(name, email, designation, company, password):
    db = current_app.db
    admins_ref = db.collection('admins')

    try:
        # Check if already registered
        docs = admins_ref.where(filter=FieldFilter("email", "==", email)).get()
        if docs:
            return {
                'status': "failure",
                'message': 'Admin already exists'
            }, 400

        hashed_password = generate_password_hash(password)
        now = datetime.datetime.utcnow()

        admins_ref.add({
            'name': name,
            'email': email,
            'designation': designation,
            'company' : company,
            'password': hashed_password,
            'createdAt': now,
            'lastLogin': now,
            'role' : "recruiter"
        })

        # Generate token
        secret_key = current_app.config['SECRET_KEY']
        token = generate_access_token(email, secret_key, role="admin")

        return {
            'status': 'success',
            'message': 'Admin registered successfully',
            'role' : "recruiter",
            'accessToken': f'Bearer {token}'
        }, 201

    except Exception as e:
        print("❌ Error during admin registration:", str(e))
        return {
            'status': "failure",
            'message': 'Registration failed',
            'error': str(e)
        }, 500


def login_admin(email, password):
    db = current_app.db
    admins_ref = db.collection('admins')

    try:
        docs = admins_ref.where(filter=FieldFilter("email", "==", email)).get()
        if not docs:
            return {
                'status': "failure",
                'message': 'Admin not found'
            }, 404

        admin_doc = docs[0]
        admin = admin_doc.to_dict()
        

        if check_password_hash(admin['password'], password):
            # Update login time
            admin_doc.reference.update({'lastLogin': datetime.datetime.utcnow()})

            # Generate token
            secret_key = current_app.config['SECRET_KEY']
            token = generate_access_token(email, secret_key, role="admin")

            return {
                'status': "success",
                'message': 'Login successful',
                'role' : admin['role'],
                'accessToken': f'Bearer {token}'
            }, 200
        else:
            return {
                'status': "failure",
                'message': 'Invalid password'
            }, 401

    except Exception as e:
        print("❌ Error during admin login:", str(e))
        return {
            'status': "failure",
            'message': 'Login failed',
            'error': str(e)
        }, 500
