from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Assessment, Question, AssessmentResult

assessment_bp = Blueprint("assessment", __name__)

# Every question uses the same 4-point scale:
# option_a = 0, option_b = 1, option_c = 2, option_d = 3
OPTION_SCORES = {"a": 0, "b": 1, "c": 2, "d": 3}

# Score ranges out of 15 (5 questions x max 3 points)
SCORE_BANDS = [
    (0, 4, "Low"),
    (5, 9, "Moderate"),
    (10, 15, "High"),
]

SUGGESTIONS = {
    ("Stress Level", "Low"): "Your stress levels look manageable right now. Keep up whatever routine is working for you.",
    ("Stress Level", "Moderate"): "Your stress level appears moderate. Try maintaining a consistent sleep routine and short daily relaxation breaks.",
    ("Stress Level", "High"): "Your stress levels seem high. Consider talking to a counselor and building in regular breaks through your day.",

    ("Anxiety Level", "Low"): "Your anxiety levels look low right now. Keep noticing what's working for you.",
    ("Anxiety Level", "Moderate"): "You're showing moderate signs of anxiety. Grounding exercises and a consistent routine may help.",
    ("Anxiety Level", "High"): "Your anxiety levels seem high. It may help to talk this through with a counselor or someone you trust.",

    ("Mood Check", "Low"): "Your mood looks steady today. Keep doing what's working.",
    ("Mood Check", "Moderate"): "Your mood seems a little low today. A short walk, some sunlight, or reaching out to a friend might help.",
    ("Mood Check", "High"): "You seem to be having a tough day. Be gentle with yourself, and consider reaching out for support.",

    ("Emotional Well-being", "Low"): "Your emotional well-being looks strong right now.",
    ("Emotional Well-being", "Moderate"): "You're managing, but it sounds like things feel effortful lately. Small consistent self-care habits can help.",
    ("Emotional Well-being", "High"): "It sounds like things have been genuinely hard lately. Consider speaking with a counselor.",
}


def get_score_label(score):
    for low, high, label in SCORE_BANDS:
        if low <= score <= high:
            return label
    return "Moderate"


@assessment_bp.route("", methods=["GET"])
@jwt_required()
def list_assessments():
    assessments = Assessment.query.all()
    return jsonify({
        "assessments": [
            {
                "assessment_id": a.assessment_id,
                "title": a.title,
                "description": a.description,
            }
            for a in assessments
        ]
    }), 200


@assessment_bp.route("/<int:assessment_id>/questions", methods=["GET"])
@jwt_required()
def get_questions(assessment_id):
    assessment = Assessment.query.get(assessment_id)
    if not assessment:
        return jsonify({"error": "Assessment not found"}), 404

    questions = Question.query.filter_by(assessment_id=assessment_id).all()

    if not questions:
        return jsonify({"error": "No questions found for this assessment yet"}), 404

    return jsonify({
        "assessment": {"assessment_id": assessment.assessment_id, "title": assessment.title},
        "questions": [
            {
                "question_id": q.question_id,
                "question_text": q.question_text,
                "options": {
                    "a": q.option_a,
                    "b": q.option_b,
                    "c": q.option_c,
                    "d": q.option_d,
                },
            }
            for q in questions
        ],
    }), 200


@assessment_bp.route("/<int:assessment_id>/submit", methods=["POST"])
@jwt_required()
def submit_assessment(assessment_id):
    user_id = get_jwt_identity()
    assessment = Assessment.query.get(assessment_id)

    if not assessment:
        return jsonify({"error": "Assessment not found"}), 404

    data = request.get_json() or {}
    answers = data.get("answers", [])  # [{ question_id, selected_option }]

    if not answers:
        return jsonify({"error": "No answers submitted"}), 400

    question_ids = [a.get("question_id") for a in answers]
    questions = Question.query.filter(Question.question_id.in_(question_ids)).all()
    valid_question_ids = {q.question_id for q in questions if q.assessment_id == assessment_id}

    total_score = 0
    for answer in answers:
        qid = answer.get("question_id")
        selected = answer.get("selected_option")

        if qid not in valid_question_ids:
            return jsonify({"error": f"Invalid question_id {qid} for this assessment"}), 400
        if selected not in OPTION_SCORES:
            return jsonify({"error": "selected_option must be one of a, b, c, d"}), 400

        total_score += OPTION_SCORES[selected]

    label = get_score_label(total_score)
    suggestion = SUGGESTIONS.get((assessment.title, label), "Thanks for checking in with yourself today.")

    result = AssessmentResult(
        user_id=user_id,
        assessment_id=assessment_id,
        score=total_score,
        result_label=label,
        suggestion=suggestion,
    )
    db.session.add(result)
    db.session.commit()

    return jsonify({
        "result": {
            "result_id": result.result_id,
            "assessment_title": assessment.title,
            "score": total_score,
            "max_score": len(answers) * 3,
            "result_label": label,
            "suggestion": suggestion,
            "taken_at": result.taken_at.isoformat(),
        }
    }), 201


@assessment_bp.route("/results", methods=["GET"])
@jwt_required()
def get_results():
    user_id = get_jwt_identity()
    results = (
        AssessmentResult.query.filter_by(user_id=user_id)
        .order_by(AssessmentResult.taken_at.desc())
        .all()
    )

    output = []
    for r in results:
        assessment = Assessment.query.get(r.assessment_id)
        output.append({
            "result_id": r.result_id,
            "assessment_title": assessment.title if assessment else "Unknown",
            "score": r.score,
            "result_label": r.result_label,
            "suggestion": r.suggestion,
            "taken_at": r.taken_at.isoformat(),
        })

    return jsonify({"results": output}), 200
