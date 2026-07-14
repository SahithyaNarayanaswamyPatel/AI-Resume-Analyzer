from flask import current_app
from werkzeug.security import generate_password_hash, check_password_hash
from google.cloud.firestore_v1.base_query import FieldFilter
from app.services.token_service import generate_access_token
import datetime

def register_user(email, password):
    db = current_app.db
    users_ref = db.collection('users')

    try:
        docs = users_ref.where(filter=FieldFilter("email", "==", email)).get()
        if docs:
            return {
                'status': "failure",
                'message': 'User already exists'
            }, 400

        hashed_password = generate_password_hash(password)
        now = datetime.datetime.utcnow()

        users_ref.add({
            'email': email,
            'password': hashed_password,
            'createdAt': now,
            'lastLogIn': now,
            'role' : "user"
        })

        # ✅ Generate access token
        secret_key = current_app.config['SECRET_KEY']
        token = generate_access_token(email, secret_key)

        return {
            'status': 'success',
            'role' : 'user',
            'message': 'User registered successfully',
            'accessToken': f'Bearer {token}'
        }, 201

    except Exception as e:
        print("❌ Error during registration:", str(e))
        return {
            'status': "failure",
            'message': 'Registration failed',
            'error': str(e)
        }, 500


def login_user(email, password):
    db = current_app.db
    users_ref = db.collection('users')

    try:
        docs = users_ref.where(filter=FieldFilter("email", "==", email)).get()
        if not docs:
            return {
                'status': "failure",
                'message': 'User not found'
            }, 404

        user_doc = docs[0]
        user = user_doc.to_dict()

        if check_password_hash(user['password'], password):
            # ✅ Update last login time
            user_doc.reference.update({'lastLogIn': datetime.datetime.utcnow()})

            # ✅ Generate access token
            secret_key = current_app.config['SECRET_KEY']
            token = generate_access_token(email, secret_key)

            return {
                'status': "success",
                'message': 'Login successful',
                'role' : user['role'],
                'accessToken': f'Bearer {token}'
            }, 200
        else:
            return {
                'status': "failure",
                'message': 'Invalid password'
            }, 401

    except Exception as e:
        print("❌ Error during login:", str(e))
        return {
            'status': "failure",
            'message': 'Login failed',
            'error': str(e)
        }, 500
