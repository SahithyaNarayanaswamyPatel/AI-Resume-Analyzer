from flask import Flask, request
from flask_cors import CORS
from app.routes.auth_routes import auth_bp
from app.utils.firestore_client import init_firestore
from app.routes.admin_auth_routes import admin_auth_bp
from app.routes.job_routes import job_bp
from app.routes.user_resume_routes import user_resume_bp
from app.routes.resume_similarity_routes import resume_similarity_bp
from app.routes.portfolio_generation_routes import portfolio_generation_bp
from app.routes.questionnaires_routes import questionnaires_bp
from app.utils.google_sheets_logger import log_request_to_sheet
from app.services.token_service import verify_jwt_token  # your existing function
from app.routes.apply_job_routes import apply_job_bp
from app.routes.admin_resume_routes import admin_resume_bp
from app.routes.analysis_routes import analysis_bp





def create_app():
    app = Flask(__name__)
    app.config.from_object('app.config.Config')

    # ✅ Enable CORS globally
    CORS(app,
    origins=["https://c0f3-2a0c-d242-9007-2400-284a-f1d-1628-f6d2.ngrok-free.app", "http://127.0.0.1:8001", "http://localhost:3000"],
    allow_headers=["Content-Type", "Authorization", "ngrok-skip-browser-warning"],
    supports_credentials=True  # optional, if you have cookies/auth headers
)
    

    # ✅ Initialize Firestore
    db = init_firestore()
    app.db = db

    # ✅ Register Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(admin_auth_bp, url_prefix='/api')
    app.register_blueprint(job_bp, url_prefix='/api/admin/job')
    app.register_blueprint(user_resume_bp, url_prefix='/api/resume')
    app.register_blueprint(resume_similarity_bp, url_prefix='/api/similarity')
    app.register_blueprint(portfolio_generation_bp, url_prefix='/api/portfolio')
    app.register_blueprint(questionnaires_bp, url_prefix='/api/questionnaires')
    app.register_blueprint(apply_job_bp, url_prefix="/api/applications")
    app.register_blueprint(admin_resume_bp, url_prefix="/api/admin/resume")
    app.register_blueprint(analysis_bp, url_prefix="/api/analysis")




    


    # ✅ Add after_request logging
    @app.after_request
    def after_request(response):
        try:
            token = request.headers.get("Authorization", "").replace("Bearer ", "")
            decoded = verify_jwt_token(token) if token else {}

            email = decoded.get("email", "N/A")
            role = decoded.get("role", "N/A")

            log_request_to_sheet(
                method=request.method,
                url=request.path,
                headers=dict(request.headers),
                body=request.get_json(silent=True),
                status_code=response.status_code,
                response=response.get_json(silent=True),
                email=email,
                role=role
            )
        except Exception as e:
            print("❌ Logging failed:", str(e))
        return response

    return app
