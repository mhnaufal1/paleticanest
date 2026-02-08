from flask import Flask
from config import Config
import google.generativeai as genai

from .extensions import db, login_manager


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # ============================
    # INIT EXTENSIONS
    # ============================
    db.init_app(app)
    login_manager.init_app(app)
    login_manager.login_view = "auth.login"
    login_manager.login_message_category = "info"

    # ============================
    # CONFIGURE GEMINI AI
    # ============================
    genai.configure(api_key=app.config["GEMINI_API_KEY"])

    # ============================
    # REGISTER BLUEPRINTS
    # ============================
    from .routes.main import main_bp
    from .routes.palette import palette_bp
    from .routes.vision import vision_bp
    from .routes.auth import auth_bp

    app.register_blueprint(main_bp)
    app.register_blueprint(palette_bp)
    app.register_blueprint(vision_bp)
    app.register_blueprint(auth_bp)

    # ============================
    # IMPORT MODELS (AFTER DB INIT)
    # ============================
    from .models import User

    # ============================
    # CREATE TABLES (IMPORTANT)
    # ============================
    with app.app_context():
        db.create_all()

    # ============================
    # LOGIN MANAGER USER LOADER
    # ============================
    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))

    return app
