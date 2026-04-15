from flask import Flask, jsonify
from flask_cors import CORS
import serial
import threading
import json
import time
import sqlite3
from pathlib import Path

app = Flask(__name__)
CORS(app)

SERIAL_PORT = "COM21"
BAUD_RATE = 9600
DB_PATH = Path(__file__).resolve().parent / "multi_brand_shoes.db"
SHOE_TABLE = "shoes_clean_v2"

ser = None
latest_scan = None
latest_status = {"status": "waiting"}


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def build_labeled_scan(sensor_values):
    return {
        "right_foot": {
            "forefoot": [sensor_values[0], sensor_values[1], sensor_values[2]],
            "lateral": [sensor_values[3], sensor_values[4]],
            "heel": [sensor_values[5], sensor_values[6], sensor_values[7]],
            "arch": [sensor_values[8]]
        },
        "left_foot": {
            "forefoot": [sensor_values[9], sensor_values[10], sensor_values[11]],
            "lateral": [sensor_values[12], sensor_values[13]],
            "heel": [sensor_values[14], sensor_values[15], sensor_values[16]],
            "arch": [sensor_values[17]]
        }
    }


def build_scan_payload(sensor_values):
    labeled = build_labeled_scan(sensor_values)
    right_totals = flatten_foot_data(labeled["right_foot"])
    left_totals = flatten_foot_data(labeled["left_foot"])

    return {
        "type": "average",
        "sensors": sensor_values,
        "labeled": labeled,
        "zone_totals": {
            "right_foot": right_totals,
            "left_foot": left_totals
        },
        "normalized_zones": {
            "right_foot": normalize(right_totals),
            "left_foot": normalize(left_totals)
        }
    }


def flatten_foot_data(foot_data):
    return {
        "forefoot": round(sum(foot_data["forefoot"]), 2),
        "lateral": round(sum(foot_data["lateral"]), 2),
        "heel": round(sum(foot_data["heel"]), 2),
        "arch": round(sum(foot_data["arch"]), 2)
    }


def normalize(pressure_data):
    total = sum(pressure_data.values())
    if total == 0:
        return {k: 0 for k in pressure_data}
    return {k: round((v / total) * 100, 2) for k, v in pressure_data.items()}


def analyze_foot(pressure_data):
    normalized = normalize(pressure_data)
    result = {}

    arch = normalized["arch"]
    heel = normalized["heel"]
    forefoot = normalized["forefoot"]
    lateral = normalized["lateral"]

    # Support / arch logic
    if arch < 15:
        result["arch_type"] = "flat"
        result["support_type"] = "motion_control"
    elif arch > 30:
        result["arch_type"] = "high"
        result["support_type"] = "neutral"
    else:
        result["arch_type"] = "normal"
        result["support_type"] = "stability"

    # Cushion logic
    if heel > 40:
        result["cushion_level"] = "high"
    elif forefoot > 40:
        result["cushion_level"] = "low"
    else:
        result["cushion_level"] = "moderate"

    # Gait estimate
    if lateral > 35:
        result["gait"] = "supination"
    elif lateral < 20:
        result["gait"] = "overpronation"
    else:
        result["gait"] = "neutral"

    result["normalized_zones"] = normalized
    return result


def combine_analysis(right_analysis, left_analysis):
    support_priority = {
        "motion_control": 3,
        "stability": 2,
        "neutral": 1
    }

    cushion_priority = {
        "high": 3,
        "moderate": 2,
        "low": 1
    }

    combined_support = max(
        [right_analysis["support_type"], left_analysis["support_type"]],
        key=lambda x: support_priority[x]
    )

    combined_cushion = max(
        [right_analysis["cushion_level"], left_analysis["cushion_level"]],
        key=lambda x: cushion_priority[x]
    )

    return {
        "support_type": combined_support,
        "cushion_level": combined_cushion,
        "arch_type": right_analysis["arch_type"]
        if right_analysis["support_type"] == combined_support
        else left_analysis["arch_type"],
        "gait": right_analysis["gait"]
        if right_analysis["support_type"] == combined_support
        else left_analysis["gait"]
    }


def map_support_candidates(value):
    support_map = {
        "motion_control": ["structured", "neutral"],
        "stability": ["structured", "neutral"],
        "neutral": ["neutral", "structured"]
    }
    return support_map.get(value, [value, "neutral"])


def map_cushion_candidates(value):
    cushion_map = {
        "high": ["plush", "moderate"],
        "moderate": ["moderate", "plush"],
        "low": ["firm", "moderate"]
    }
    return cushion_map.get(value, [value, "moderate"])


def score_recommendation(row, analysis):
    score = 0

    primary_support, secondary_support = map_support_candidates(analysis["support_type"])
    primary_cushion, secondary_cushion = map_cushion_candidates(analysis["cushion_level"])

    if row["support_type"] == primary_support:
        score += 40
    elif row["support_type"] == secondary_support:
        score += 26

    if row["cushion_level"] == primary_cushion:
        score += 28
    elif row["cushion_level"] == secondary_cushion:
        score += 18

    category = row["category"]
    if category == "athletic":
        score += 14
    elif category == "casual":
        score += 10
    elif category in ("formal", "sandals", "boots"):
        score -= 12

    surface = row["surface"]
    if surface in ("road", "court", "trail"):
        score += 8
    elif surface == "casual":
        score += 4

    width = row["width"]
    if width == "medium":
        score += 6
    elif width == "wide":
        score += 4

    if analysis.get("arch_type") == "flat" and row["support_type"] == "structured":
        score += 8

    if analysis.get("arch_type") == "high" and row["support_type"] == "neutral":
        score += 8

    if analysis.get("gait") == "supination" and row["cushion_level"] in ("plush", "moderate"):
        score += 6

    if analysis.get("gait") == "overpronation" and row["support_type"] == "structured":
        score += 6

    if isinstance(row["drop_mm"], (int, float)):
        if row["drop_mm"] >= 8:
            score += 4
        elif row["drop_mm"] > 0:
            score += 2

    return score


def get_recommendations(conn, analysis):
    query = f"""
    SELECT *
    FROM {SHOE_TABLE}
    """
    rows = [dict(row) for row in conn.execute(query).fetchall()]

    ranked_rows = sorted(
        rows,
        key=lambda row: (
            score_recommendation(row, analysis),
            1 if row["category"] == "athletic" else 0,
            1 if row["support_type"] != "unknown" else 0,
            1 if row["cushion_level"] != "unknown" else 0
        ),
        reverse=True
    )

    return ranked_rows[:10]


def serial_reader():
    global ser, latest_scan, latest_status

    print(f"Trying to connect to {SERIAL_PORT} at {BAUD_RATE} baud...")

    try:
        ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)
        time.sleep(2)
        print(f"Connected to {SERIAL_PORT}")

        while True:
            line = ser.readline().decode("utf-8", errors="ignore").strip()

            if not line:
                continue

            print("RAW:", line)

            try:
                data = json.loads(line)

                if data.get("type") == "average":
                    sensors = data.get("sensors", [])

                    if len(sensors) == 18:
                        latest_scan = build_scan_payload(sensors)
                        latest_status = {"status": "scan_received"}
                    else:
                        latest_scan = {
                            "type": "average",
                            "sensors": sensors,
                            "error": "Expected 18 sensor values"
                        }
                        latest_status = {
                            "status": "error",
                            "message": "Expected 18 sensor values"
                        }
                else:
                    latest_status = data

            except json.JSONDecodeError:
                print("Bad JSON:", line)

    except Exception as e:
        print("Serial error:", e)
        latest_status = {"status": "error", "message": str(e)}


@app.route("/")
def home():
    return jsonify({
        "message": "Server running",
        "serial_connected": bool(ser and ser.is_open),
        "routes": ["/api/status", "/api/latest", "/api/start", "/api/recommendations", "/recommend"]
    })


@app.route("/api/status")
def status():
    return jsonify({
        "serial_connected": bool(ser and ser.is_open),
        "latest_status": latest_status
    })


@app.route("/api/latest")
def latest():
    if latest_scan:
        return jsonify(latest_scan)
    return jsonify({"error": "No data yet"}), 404


@app.route("/api/start", methods=["POST"])
def start():
    global ser, latest_scan

    if ser and ser.is_open:
        latest_scan = None
        print("Sending 's' to Arduino...")
        ser.write(b's')
        return jsonify({"message": "Scan started"})

    print("Start requested, but serial is not connected.")
    return jsonify({"error": "Serial not connected"}), 500


@app.route("/recommend", methods=["GET"])
@app.route("/api/recommendations", methods=["GET"])
def recommend():
    global latest_scan

    if not latest_scan or "labeled" not in latest_scan:
        return jsonify({"error": "No scan data available"}), 404

    labeled = latest_scan["labeled"]

    right_raw = labeled["right_foot"]
    left_raw = labeled["left_foot"]

    right_totals = flatten_foot_data(right_raw)
    left_totals = flatten_foot_data(left_raw)

    right_analysis = analyze_foot(right_totals)
    left_analysis = analyze_foot(left_totals)
    combined_analysis = combine_analysis(right_analysis, left_analysis)

    conn = get_db_connection()
    try:
        right_shoes = get_recommendations(conn, right_analysis)
        left_shoes = get_recommendations(conn, left_analysis)
        combined_shoes = get_recommendations(conn, combined_analysis)
    finally:
        conn.close()

    return jsonify({
        "right_foot": {
            "raw": right_raw,
            "zone_totals": right_totals,
            "analysis": right_analysis,
            "recommendations": right_shoes
        },
        "left_foot": {
            "raw": left_raw,
            "zone_totals": left_totals,
            "analysis": left_analysis,
            "recommendations": left_shoes
        },
        "combined_recommendation": {
            "analysis": combined_analysis,
            "recommendations": combined_shoes
        }
    })


if __name__ == "__main__":
    thread = threading.Thread(target=serial_reader, daemon=True)
    thread.start()
    app.run(debug=True, use_reloader=False, host="127.0.0.1", port=5000)
