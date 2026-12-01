from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, AssessmentResult, Assessment, MoodTracking, JournalEntry

analytics_bp = Blueprint("analytics", __name__)

VALID_MOODS = {"happy", "neutral", "low", "stressed"}


@analytics_bp.route("/mood", methods=["POST"])
@jwt_required()
def log_mood():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    mood = data.get("mood")

    if mood not in VALID_MOODS:
        return jsonify({"error": f"mood must be one of {sorted(VALID_MOODS)}"}), 400

    today = datetime.utcnow().date()
    existing = MoodTracking.query.filter_by(user_id=user_id, logged_at=today).first()

    if existing:
        existing.mood = mood
    else:
        existing = MoodTracking(user_id=user_id, mood=mood, logged_at=today)
        db.session.add(existing)

    db.session.commit()
    return jsonify({"mood_id": existing.mood_id, "mood": existing.mood, "logged_at": str(existing.logged_at)}), 200


@analytics_bp.route("/mood/today", methods=["GET"])
@jwt_required()
def get_today_mood():
    user_id = get_jwt_identity()
    today = datetime.utcnow().date()
    entry = MoodTracking.query.filter_by(user_id=user_id, logged_at=today).first()
    return jsonify({"mood": entry.mood if entry else None}), 200


@analytics_bp.route("/summary", methods=["GET"])
@jwt_required()
def get_summary():
    user_id = get_jwt_identity()

    # --- Assessment score trend (last 10 results, oldest first) ---
    results = (
        AssessmentResult.query.filter_by(user_id=user_id)
        .order_by(AssessmentResult.taken_at.asc())
        .all()
    )
    trend = []
    for r in results[-10:]:
        assessment = Assessment.query.get(r.assessment_id)
        trend.append({
            "assessment_title": assessment.title if assessment else "Unknown",
            "score": r.score,
            "result_label": r.result_label,
            "taken_at": r.taken_at.isoformat(),
        })

    # --- Mood distribution (last 30 days) ---
    thirty_days_ago = datetime.utcnow().date() - timedelta(days=30)
    moods = MoodTracking.query.filter(
        MoodTracking.user_id == user_id, MoodTracking.logged_at >= thirty_days_ago
    ).all()
    mood_distribution = {}
    for m in moods:
        mood_distribution[m.mood] = mood_distribution.get(m.mood, 0) + 1

    # --- Journal activity ---
    journal_count = JournalEntry.query.filter_by(user_id=user_id).count()

    # --- Latest result per assessment type (for a quick-glance card) ---
    latest_by_type = {}
    for r in reversed(results):
        assessment = Assessment.query.get(r.assessment_id)
        title = assessment.title if assessment else "Unknown"
        if title not in latest_by_type:
            latest_by_type[title] = {"score": r.score, "result_label": r.result_label}

    return jsonify({
        "score_trend": trend,
        "mood_distribution": mood_distribution,
        "journal_entry_count": journal_count,
        "total_assessments_taken": len(results),
        "latest_by_type": latest_by_type,
    }), 200
