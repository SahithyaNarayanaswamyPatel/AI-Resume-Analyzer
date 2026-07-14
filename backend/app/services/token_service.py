import jwt
import datetime
from flask import current_app


def generate_access_token(email, secret_key, role="user", expires_in=3600):
    payload = {
        'email': email,
        'role': role,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(seconds=expires_in),
        'iat': datetime.datetime.utcnow()
    }
    token = jwt.encode(payload, secret_key, algorithm='HS256')
    
    return token if isinstance(token, str) else token.decode('utf-8')

# app/utils/auth_utils.py

def verify_jwt_token(token):
    if token.startswith("Bearer "):
        token = token.split(" ")[1]
    return jwt.decode(token, current_app.config["SECRET_KEY"], algorithms=["HS256"])
