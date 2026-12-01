from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Counselor, Appointment

counseling_bp = Blueprint("counseling", __name__)


@counseling_bp.route("/counselors", methods=["GET"])
@jwt_required()
def list_counselors():
    specialization = request.args.get("specialization")
    query = Counselor.query.filter_by(is_available=True)
    if specialization:
        query = query.filter(Counselor.specialization.ilike(f"%{specialization}%"))
    counselors = query.all()

    return jsonify({
        "counselors": [
            {
                "counselor_id": c.counselor_id,
                "full_name": c.full_name,
                "specialization": c.specialization,
                "bio": c.bio,
                "email": c.email,
            }
            for c in counselors
        ]
    }), 200


@counseling_bp.route("/appointments", methods=["POST"])
@jwt_required()
def book_appointment():
    user_id = get_jwt_identity()
    data = request.get_json() or {}

    counselor_id = data.get("counselor_id")
    appointment_time_str = data.get("appointment_time")  # ISO format e.g. 2026-08-01T14:30

    if not counselor_id or not appointment_time_str:
        return jsonify({"error": "counselor_id and appointment_time are required"}), 400

    counselor = Counselor.query.get(counselor_id)
    if not counselor:
        return jsonify({"error": "Counselor not found"}), 404

    try:
        appointment_time = datetime.fromisoformat(appointment_time_str)
    except ValueError:
        return jsonify({"error": "appointment_time must be an ISO datetime, e.g. 2026-08-01T14:30"}), 400

    if appointment_time < datetime.utcnow():
        return jsonify({"error": "Appointment time must be in the future"}), 400

    appointment = Appointment(
        user_id=user_id,
        counselor_id=counselor_id,
        appointment_time=appointment_time,
        status="pending",
    )
    db.session.add(appointment)
    db.session.commit()

    return jsonify({
        "appointment": {
            "appointment_id": appointment.appointment_id,
            "counselor_name": counselor.full_name,
            "appointment_time": appointment.appointment_time.isoformat(),
            "status": appointment.status,
        }
    }), 201


@counseling_bp.route("/appointments", methods=["GET"])
@jwt_required()
def list_appointments():
    user_id = get_jwt_identity()
    appointments = (
        Appointment.query.filter_by(user_id=user_id)
        .order_by(Appointment.appointment_time.desc())
        .all()
    )

    output = []
    for a in appointments:
        counselor = Counselor.query.get(a.counselor_id)
        output.append({
            "appointment_id": a.appointment_id,
            "counselor_name": counselor.full_name if counselor else "Unknown",
            "specialization": counselor.specialization if counselor else None,
            "appointment_time": a.appointment_time.isoformat(),
            "status": a.status,
        })

    return jsonify({"appointments": output}), 200


@counseling_bp.route("/appointments/<int:appointment_id>/cancel", methods=["PUT"])
@jwt_required()
def cancel_appointment(appointment_id):
    user_id = get_jwt_identity()
    appointment = Appointment.query.filter_by(appointment_id=appointment_id, user_id=user_id).first()

    if not appointment:
        return jsonify({"error": "Appointment not found"}), 404
    if appointment.status == "cancelled":
        return jsonify({"error": "Appointment is already cancelled"}), 400

    appointment.status = "cancelled"
    db.session.commit()

    return jsonify({"message": "Appointment cancelled"}), 200
