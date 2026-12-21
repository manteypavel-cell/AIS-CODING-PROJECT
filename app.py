import os
import sqlite3
from datetime import datetime, timedelta
from flask import Flask, render_template, request, redirect, url_for, session, jsonify
from dotenv import load_dotenv

# Load environment variables from a local .env file
load_dotenv()

app = Flask(__name__)
# If SECRET_KEY is missing from .env, this will raise an error instead of using a hardcoded default
app.secret_key = os.environ["SECRET_KEY"] 

# Set session timeout duration (e.g., expires after 30 minutes of inactivity)
app.permanent_session_lifetime = timedelta(minutes=30)

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DB_PATH = os.path.join(BASE_DIR, "ais_school.db")


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db_connection()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS slides (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            image_url TEXT,
            description TEXT NOT NULL,
            date_posted TEXT NOT NULL
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT NOT NULL,
            reason TEXT NOT NULL,
            date_sent TEXT NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


# Auto-create ais_school.db and tables on startup
init_db()


# ─────────────── AUTHENTICATION ───────────────

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        data = request.get_json() or {}
        
        # Pull credentials strictly from environment variables
        expected_user = os.environ.get("ADMIN_USERNAME")
        expected_pass = os.environ.get("ADMIN_PASSWORD")
        
        if data.get("username") == expected_user and data.get("password") == expected_pass:
            session.permanent = True     # Activates the session timeout timer
            session["logged_in"] = True  # Sets session cookie
            return jsonify({"success": True})
        return jsonify({"success": False}), 401

    # If already logged in and session is active, skip straight to admin
    if session.get("logged_in"):
        return redirect(url_for("admin"))

    return render_template("login.html")


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


# ─────────────── PUBLIC PAGES ───────────────

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/alumni")
def alumni():
    return render_template("alumni.html")


@app.route("/gallery")
def gallery():
    return render_template("gallery.html")


@app.route("/news")
def news_page():
    conn = get_db_connection()
    slides = conn.execute("SELECT * FROM slides ORDER BY id DESC").fetchall()
    conn.close()
    return render_template("news.html", slides=slides)


@app.route("/contact", methods=["GET", "POST"])
def contact_page():
    submitted = False
    if request.method == "POST":
        first_name = request.form.get("firstName", "").strip()
        last_name = request.form.get("lastName", "").strip()
        email = request.form.get("email", "").strip()
        reason = request.form.get("reason", "").strip()

        if first_name and last_name and email and reason:
            date_sent = datetime.now().strftime("%B %d, %Y · %I:%M %p")
            conn = get_db_connection()
            conn.execute(
                "INSERT INTO messages (first_name, last_name, email, reason, date_sent) VALUES (?, ?, ?, ?, ?)",
                (first_name, last_name, email, reason, date_sent),
            )
            conn.commit()
            conn.close()
            submitted = True

    return render_template("contact.html", submitted=submitted)


# ─────────────── ADMIN PORTAL (PROTECTED) ───────────────

@app.route("/admin")
def admin():
    if not session.get("logged_in"):  # Server-side check blocks unauthorized access
        return redirect(url_for("login"))

    conn = get_db_connection()
    slides = conn.execute("SELECT * FROM slides ORDER BY id DESC").fetchall()
    conn.close()
    return render_template("admin.html", slides=slides)


@app.route("/register", methods=["POST"])
def register_news():
    if not session.get("logged_in"):
        return redirect(url_for("login"))

    name = request.form.get("news_slide", "").strip()
    image_url = request.form.get("image_url", "").strip()
    description = request.form.get("description", "").strip()

    if name and description:
        date_posted = datetime.now().strftime("%B %d, %Y")
        conn = get_db_connection()
        conn.execute(
            "INSERT INTO slides (name, image_url, description, date_posted) VALUES (?, ?, ?, ?)",
            (name, image_url, description, date_posted),
        )
        conn.commit()
        conn.close()

    return redirect(url_for("admin"))


@app.route("/delete_news", methods=["POST"])
def delete_news():
    if not session.get("logged_in"):
        return redirect(url_for("login"))

    slide_id = request.form.get("slide_id")
    if slide_id:
        conn = get_db_connection()
        conn.execute("DELETE FROM slides WHERE id = ?", (slide_id,))
        conn.commit()
        conn.close()
    return redirect(url_for("admin"))


@app.route("/admin/contact")
def admin_contact():
    if not session.get("logged_in"):  # Server-side check blocks unauthorized access
        return redirect(url_for("login"))

    conn = get_db_connection()
    messages = conn.execute("SELECT * FROM messages ORDER BY id DESC").fetchall()
    conn.close()
    return render_template("admin-contact.html", messages=messages)


@app.route("/delete_message", methods=["POST"])
def delete_message():
    if not session.get("logged_in"):
        return redirect(url_for("login"))

    message_id = request.form.get("message_id")
    if message_id:
        conn = get_db_connection()
        conn.execute("DELETE FROM messages WHERE id = ?", (message_id,))
        conn.commit()
        conn.close()
    return redirect(url_for("admin_contact"))


if __name__ == "__main__":
    app.run(debug=True)