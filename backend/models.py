from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    user_id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "user_id": self.user_id,
            "full_name": self.full_name,
            "email": self.email,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Assessment(db.Model):
    __tablename__ = "assessments"

    assessment_id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text)


class Question(db.Model):
    __tablename__ = "questions"

    question_id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey("assessments.assessment_id"))
    question_text = db.Column(db.Text, nullable=False)
    option_a = db.Column(db.String(255))
    option_b = db.Column(db.String(255))
    option_c = db.Column(db.String(255))
    option_d = db.Column(db.String(255))


class AssessmentResult(db.Model):
    __tablename__ = "assessment_results"

    result_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"))
    assessment_id = db.Column(db.Integer, db.ForeignKey("assessments.assessment_id"))
    score = db.Column(db.Integer, nullable=False)
    result_label = db.Column(db.String(50))
    suggestion = db.Column(db.Text)
    taken_at = db.Column(db.DateTime, default=datetime.utcnow)


class ChatHistory(db.Model):
    __tablename__ = "chat_history"

    chat_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"))
    sender = db.Column(db.Enum("user", "ai", name="sender_enum"), nullable=False)
    message = db.Column(db.Text, nullable=False)
    sentiment = db.Column(db.String(30))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class JournalPrompt(db.Model):
    __tablename__ = "journal_prompts"

    prompt_id = db.Column(db.Integer, primary_key=True)
    prompt_text = db.Column(db.String(255), nullable=False)


class JournalEntry(db.Model):
    __tablename__ = "journal_entries"

    entry_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"))
    prompt_id = db.Column(db.Integer, db.ForeignKey("journal_prompts.prompt_id"))
    content = db.Column(db.Text, nullable=False)
    mood_tag = db.Column(db.String(30))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Reminder(db.Model):
    __tablename__ = "reminders"

    reminder_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"))
    reminder_time = db.Column(db.Time, nullable=False)
    is_active = db.Column(db.Boolean, default=True)


class Counselor(db.Model):
    __tablename__ = "counselors"

    counselor_id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    specialization = db.Column(db.String(150))
    bio = db.Column(db.Text)
    email = db.Column(db.String(150))
    is_available = db.Column(db.Boolean, default=True)


class Appointment(db.Model):
    __tablename__ = "appointments"

    appointment_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"))
    counselor_id = db.Column(db.Integer, db.ForeignKey("counselors.counselor_id"))
    appointment_time = db.Column(db.DateTime, nullable=False)
    status = db.Column(
        db.Enum("pending", "confirmed", "completed", "cancelled", name="status_enum"),
        default="pending",
    )
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class MoodTracking(db.Model):
    __tablename__ = "mood_tracking"

    mood_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"))
    mood = db.Column(db.String(30), nullable=False)
    logged_at = db.Column(db.Date, nullable=False)


class SupportMessage(db.Model):
    __tablename__ = "support_messages"

    message_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(30), nullable=False)  # bug | question | feedback
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
