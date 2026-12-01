import random
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, JournalEntry, JournalPrompt, Reminder

journal_bp = Blueprint("journal", __name__)


@journal_bp.route("/prompts", methods=["GET"])
@jwt_required()
def get_prompts():
    prompts = JournalPrompt.query.all()
    return jsonify({
        "prompts": [{"prompt_id": p.prompt_id, "prompt_text": p.prompt_text} for p in prompts]
    }), 200


@journal_bp.route("/prompts/random", methods=["GET"])
@jwt_required()
def get_random_prompt():
    prompts = JournalPrompt.query.all()
    if not prompts:
        return jsonify({"error": "No prompts available"}), 404
    p = random.choice(prompts)
    return jsonify({"prompt_id": p.prompt_id, "prompt_text": p.prompt_text}), 200


@journal_bp.route("/entries", methods=["POST"])
@jwt_required()
def create_entry():
    user_id = get_jwt_identity()
    data = request.get_json() or {}

    content = (data.get("content") or "").strip()
    prompt_id = data.get("prompt_id")
    mood_tag = data.get("mood_tag")

    if not content:
        return jsonify({"error": "Journal entry cannot be empty"}), 400

    entry = JournalEntry(user_id=user_id, prompt_id=prompt_id, content=content, mood_tag=mood_tag)
    db.session.add(entry)
    db.session.commit()

    return jsonify({
        "entry": {
            "entry_id": entry.entry_id,
            "content": entry.content,
            "mood_tag": entry.mood_tag,
            "created_at": entry.created_at.isoformat(),
        }
    }), 201


@journal_bp.route("/entries", methods=["GET"])
@jwt_required()
def get_entries():
    user_id = get_jwt_identity()
    entries = (
        JournalEntry.query.filter_by(user_id=user_id)
        .order_by(JournalEntry.created_at.desc())
        .all()
    )
    return jsonify({
        "entries": [
            {
                "entry_id": e.entry_id,
                "content": e.content,
                "mood_tag": e.mood_tag,
                "created_at": e.created_at.isoformat(),
            }
            for e in entries
        ]
    }), 200


@journal_bp.route("/insights", methods=["GET"])
@jwt_required()
def get_insights():
    """Lightweight pattern analysis over the user's journal entries.
    Not a real NLP model — counts mood tags and recent activity.
    Swap in a real AI call here later if deeper analysis is needed."""
    user_id = get_jwt_identity()
    entries = JournalEntry.query.filter_by(user_id=user_id).all()

    if not entries:
        return jsonify({
            "total_entries": 0,
            "mood_breakdown": {},
            "streak_days": 0,
            "message": "Start journaling to see your patterns here.",
        }), 200

    mood_counts = {}
    for e in entries:
        tag = e.mood_tag or "unspecified"
        mood_counts[tag] = mood_counts.get(tag, 0) + 1

    # Simple streak: consecutive days (including today) with at least one entry
    dates_with_entries = {e.created_at.date() for e in entries}
    streak = 0
    cursor = datetime.utcnow().date()
    while cursor in dates_with_entries:
        streak += 1
        cursor -= timedelta(days=1)

    most_common_mood = max(mood_counts, key=mood_counts.get)

    negative_tags = {"stressed", "anxious", "sad", "low"}
    negative_count = sum(v for k, v in mood_counts.items() if k in negative_tags)
    message = (
        f"Your entries show a recurring pattern of '{most_common_mood}' moods. "
        f"Consider planning short breaks and keeping a consistent routine."
        if negative_count >= max(1, len(entries) // 2)
        else "Your journaling shows a fairly balanced emotional pattern lately — keep it up."
    )

    return jsonify({
        "total_entries": len(entries),
        "mood_breakdown": mood_counts,
        "streak_days": streak,
        "message": message,
    }), 200


# ---------- Reminders (simple: one reminder per user) ----------

@journal_bp.route("/reminder", methods=["GET"])
@jwt_required()
def get_reminder():
    user_id = get_jwt_identity()
    reminder = Reminder.query.filter_by(user_id=user_id).first()
    if not reminder:
        return jsonify({"reminder": None}), 200
    return jsonify({
        "reminder": {
            "reminder_id": reminder.reminder_id,
            "reminder_time": reminder.reminder_time.strftime("%H:%M"),
            "is_active": reminder.is_active,
        }
    }), 200


@journal_bp.route("/reminder", methods=["PUT"])
@jwt_required()
def set_reminder():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    time_str = data.get("reminder_time")  # "HH:MM"
    is_active = data.get("is_active", True)

    if not time_str:
        return jsonify({"error": "reminder_time is required, e.g. '20:00'"}), 400

    try:
        parsed_time = datetime.strptime(time_str, "%H:%M").time()
    except ValueError:
        return jsonify({"error": "reminder_time must be in HH:MM format"}), 400

    reminder = Reminder.query.filter_by(user_id=user_id).first()
    if reminder:
        reminder.reminder_time = parsed_time
        reminder.is_active = is_active
    else:
        reminder = Reminder(user_id=user_id, reminder_time=parsed_time, is_active=is_active)
        db.session.add(reminder)

    db.session.commit()

    return jsonify({
        "reminder": {
            "reminder_id": reminder.reminder_id,
            "reminder_time": reminder.reminder_time.strftime("%H:%M"),
            "is_active": reminder.is_active,
        }
    }), 200
