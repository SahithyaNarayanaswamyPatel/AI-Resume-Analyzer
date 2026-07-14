import firebase_admin
from firebase_admin import credentials, firestore
import json

def init_firestore():
    FIREBASE_CREDENTIALS_PATH = "app/secretKey.json"

    # Debug the actual file content
    with open(FIREBASE_CREDENTIALS_PATH) as f:
        key_data = json.load(f)
        print("🔐 Credential project ID:", key_data.get("project_id"))

    if not firebase_admin._apps:
        cred = credentials.Certificate(FIREBASE_CREDENTIALS_PATH)
        firebase_admin.initialize_app(cred)

    db = firestore.client()
    print("✅ Firestore database connected.")
    return db
