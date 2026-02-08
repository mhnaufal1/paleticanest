from flask import Blueprint, render_template
from flask_login import login_required, current_user
from flask import render_template
import random

main_bp = Blueprint("main", __name__)

@main_bp.route("/")
def home():
    return render_template("index.html")

@main_bp.route("/dashboard")
@login_required
def dashboard():
    usage_data = [random.randint(0, 5) for _ in range(7)]

    return render_template(
        "dashboard.html",
        user=current_user,
        usage_data=usage_data
    )
