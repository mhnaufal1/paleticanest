from flask import Blueprint, request, jsonify, session
from flask_login import current_user
from app.services.gemini_service import generate_text
from app.services.prompt_builder import build_palette_prompt
from app.utils.json_cleaner import clean_json_string
from app.models import User
from app import db
import json

palette_bp = Blueprint("palette", __name__)


@palette_bp.route("/generate_palette", methods=["POST"])
def generate_palette():
    try:
        # ============================
        # LIMIT SYSTEM
        # ============================

        if not current_user.is_authenticated:
            session["guest_count"] = session.get("guest_count", 0) + 1

            if session["guest_count"] > 10:
                return jsonify({
                    "error": "Batas maksimal 10 generate untuk guest. Silakan login."
                }), 403
        else:
            current_user.usage_count += 1
            db.session.commit()

        # ============================
        # GET DATA FROM FRONTEND
        # ============================

        data = request.get_json()
        query = data.get("query")
        mode = data.get("mode", "any")

        if not query:
            return jsonify({"error": "Tema tidak boleh kosong"}), 400

        # ============================
        # BUILD PROMPT
        # ============================

        prompt = build_palette_prompt(query, mode)

        # ============================
        # CALL GEMINI SERVICE
        # ============================

        response_text = generate_text(prompt)

        # ============================
        # CLEAN JSON
        # ============================

        cleaned = clean_json_string(response_text)
        result = json.loads(cleaned)

        # ============================
        # RETURN SUCCESS
        # ============================

        return jsonify(result)

    except Exception as e:
        print("ERROR GENERATE PALETTE:", e)
        return jsonify({
            "error": "Gagal terhubung ke AI. Coba lagi."
        }), 500
