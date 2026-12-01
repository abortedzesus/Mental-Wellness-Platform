import re
from flask import Blueprint, request, jsonify
from models import db, SupportMessage

support_bp = Blueprint("support", __name__)

VALID_CATEGORIES = {"bug", "question", "feedback"}
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@support_bp.route("/contact", methods=["POST"])
def submit_contact():
    """Public endpoint — no login required, so visitors can report
    bugs or ask questions before ever creating an account."""
    data = request.get_json() or {}

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    category = data.get("category", "question")
    message = (data.get("message") or "").strip()

    if not name or not email or not message:
        return jsonify({"error": "name, email, and message are required"}), 400
    if not EMAIL_PATTERN.match(email):
        return jsonify({"error": "Please enter a valid email address"}), 400
    if category not in VALID_CATEGORIES:
        category = "question"
    if len(message) > 3000:
        return jsonify({"error": "Message is too long (max 3000 characters)"}), 400

    entry = SupportMessage(name=name, email=email, category=category, message=message)
    db.session.add(entry)
    db.session.commit()

    return jsonify({"message": "Thanks — your message has been received."}), 201
