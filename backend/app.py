from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from models import db
from routes.auth import auth_bp, bcrypt
from routes.assessment import assessment_bp
from routes.chat import chat_bp
from routes.journal import journal_bp
from routes.counseling import counseling_bp
from routes.analytics import analytics_bp
from routes.support import support_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # --- Extensions ---
    db.init_app(app)
    bcrypt.init_app(app)
    JWTManager(app)
    CORS(app)  # allows the frontend (served separately) to call this API

    # --- Blueprints (one per module, more will be added as modules are built) ---
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(assessment_bp, url_prefix="/api/assessments")
    app.register_blueprint(chat_bp, url_prefix="/api/chat")
    app.register_blueprint(journal_bp, url_prefix="/api/journal")
    app.register_blueprint(counseling_bp, url_prefix="/api/counseling")
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")
    app.register_blueprint(support_bp, url_prefix="/api/support")

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({"status": "ok", "message": "Wellness Platform API is running"}), 200

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)
