import re
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, ChatHistory

chat_bp = Blueprint("chat", __name__)

# ============================================================
# AI provider hook
# ------------------------------------------------------------
# This project is scoped for OpenAI API / Gemini API (per the
# tech stack). To wire up a real model:
#   1. pip install openai   (or google-generativeai)
#   2. add OPENAI_API_KEY to .env
#   3. replace the body of call_ai_provider() below with a
#      real API call, keeping the same (reply_text, sentiment)
#      return shape.
#
# Until then, this uses a lightweight rule-based fallback so
# the module is fully functional and demoable without any API
# key or network access — useful for the college demo.
# ============================================================

CONCERNING_PATTERNS = [
    r"\bkill myself\b", r"\bsuicid", r"\bend my life\b", r"\bwant to die\b",
    r"\bhurt myself\b", r"\bself[- ]harm\b", r"\bno reason to live\b",
]

NEGATIVE_WORDS = {"sad", "stressed", "anxious", "overwhelmed", "tired", "worried",
                   "lonely", "angry", "hopeless", "exhausted", "scared", "upset"}
POSITIVE_WORDS = {"happy", "good", "great", "excited", "grateful", "calm",
                   "relaxed", "proud", "hopeful", "better"}

COPING_RESPONSES = [
    "That sounds like a lot to carry. Try naming one small thing you can control right now — sometimes that's enough to loosen the overwhelm a bit.",
    "It makes sense you'd feel that way given what you're dealing with. A short break — even five minutes away from the task — can help reset things.",
    "Thanks for sharing that. Slow, deliberate breathing (in for 4, hold for 4, out for 6) can help take the edge off in the moment.",
    "That's a heavy feeling to sit with. Would it help to write it down in your journal, or talk through what's underneath it?",
]

POSITIVE_RESPONSES = [
    "That's really good to hear. What do you think helped get you there?",
    "Glad you're feeling that way — it's worth noticing and holding onto.",
    "That's great. Small wins like this are worth acknowledging.",
]

NEUTRAL_RESPONSES = [
    "I'm here and listening. Want to tell me a bit more about what's on your mind?",
    "Got it. What would be most helpful to talk through right now?",
]

CRISIS_REPLY = (
    "I'm really glad you told me this, and I want to take it seriously. I'm not able to provide "
    "crisis support myself, but please reach out to a crisis helpline or a trusted person right now — "
    "you don't have to go through this alone. In India, you can call the KIRAN helpline at 1800-599-0019 "
    "(toll-free, 24/7). If you're in immediate danger, please contact local emergency services."
)


def detect_sentiment(text):
    lowered = text.lower()

    for pattern in CONCERNING_PATTERNS:
        if re.search(pattern, lowered):
            return "concerning"

    neg_hits = sum(1 for w in NEGATIVE_WORDS if w in lowered)
    pos_hits = sum(1 for w in POSITIVE_WORDS if w in lowered)

    if neg_hits > pos_hits:
        return "negative"
    if pos_hits > neg_hits:
        return "positive"
    return "neutral"


def call_ai_provider(message, sentiment, history_count):
    """Generates the AI's reply. Swap this out for a real OpenAI/Gemini call later."""
    import random

    if sentiment == "concerning":
        return CRISIS_REPLY

    if sentiment == "negative":
        return random.choice(COPING_RESPONSES)
    if sentiment == "positive":
        return random.choice(POSITIVE_RESPONSES)
    return random.choice(NEUTRAL_RESPONSES)


@chat_bp.route("/send", methods=["POST"])
@jwt_required()
def send_message():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    message = (data.get("message") or "").strip()

    if not message:
        return jsonify({"error": "Message cannot be empty"}), 400
    if len(message) > 2000:
        return jsonify({"error": "Message is too long (max 2000 characters)"}), 400

    sentiment = detect_sentiment(message)

    user_msg = ChatHistory(user_id=user_id, sender="user", message=message, sentiment=sentiment)
    db.session.add(user_msg)
    db.session.commit()

    history_count = ChatHistory.query.filter_by(user_id=user_id).count()
    reply_text = call_ai_provider(message, sentiment, history_count)

    ai_msg = ChatHistory(user_id=user_id, sender="ai", message=reply_text, sentiment=None)
    db.session.add(ai_msg)
    db.session.commit()

    return jsonify({
        "user_message": {
            "chat_id": user_msg.chat_id,
            "sender": "user",
            "message": message,
            "sentiment": sentiment,
            "created_at": user_msg.created_at.isoformat(),
        },
        "ai_message": {
            "chat_id": ai_msg.chat_id,
            "sender": "ai",
            "message": reply_text,
            "created_at": ai_msg.created_at.isoformat(),
        },
        "flagged": sentiment == "concerning",
    }), 201


@chat_bp.route("/history", methods=["GET"])
@jwt_required()
def get_history():
    user_id = get_jwt_identity()
    messages = (
        ChatHistory.query.filter_by(user_id=user_id)
        .order_by(ChatHistory.created_at.asc())
        .all()
    )
    return jsonify({
        "messages": [
            {
                "chat_id": m.chat_id,
                "sender": m.sender,
                "message": m.message,
                "sentiment": m.sentiment,
                "created_at": m.created_at.isoformat(),
            }
            for m in messages
        ]
    }), 200
