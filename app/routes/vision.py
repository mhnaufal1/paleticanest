from flask import Blueprint, request, jsonify
from app.services.gemini_service import generate_multimodal
from app.services.prompt_builder import build_vision_prompt
from app.utils.image_decoder import decode_base64_image
from app.utils.json_cleaner import clean_json_string
import json

vision_bp = Blueprint("vision", __name__)

@vision_bp.route("/analyze_image", methods=["POST"])
def analyze_image():
    data = request.json
    image_data = data.get("image")

    if not image_data:
        return jsonify({"error": "Tidak ada gambar dikirim"}), 400

    try:
        image = decode_base64_image(image_data)
        prompt = build_vision_prompt()

        raw = generate_multimodal(prompt, image)
        cleaned = clean_json_string(raw)
        result = json.loads(cleaned)

        return jsonify(result)

    except Exception:
        return jsonify({"error": "Gagal menganalisis desain."}), 500
