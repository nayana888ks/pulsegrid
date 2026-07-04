# app.py — tiny Flask web server that exposes one endpoint: POST /check
#
# The Node.js backend calls this for every single metric it reads off
# the Redis stream. It sends: { server_id, cpu_pct, memory_pct, error_count }
# This service replies: { is_anomaly, score, anomaly_type }
#
# Flask is used here because it's the simplest possible Python web framework —
# just a function with a URL attached to it.

from flask import Flask, request, jsonify
from model import predict
from train import pre_warm_models

app = Flask(__name__)

# Pre-warm models with synthetic data before accepting any real requests
pre_warm_models()


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/check", methods=["POST"])
def check():
    """
    Expects JSON body:
      { "server_id": 3, "cpu_pct": 45.2, "memory_pct": 88.1, "error_count": 0 }

    Returns:
      { "is_anomaly": true, "score": -0.23, "anomaly_type": "memory_anomaly" }
    """
    body = request.get_json()

    if not body:
        return jsonify({"error": "No JSON body received"}), 400

    try:
        server_id = int(body["server_id"])
        cpu_pct = float(body["cpu_pct"])
        memory_pct = float(body["memory_pct"])
        error_count = int(body["error_count"])
    except (KeyError, ValueError) as e:
        return jsonify({"error": f"Invalid input: {e}"}), 400

    result = predict(server_id, cpu_pct, memory_pct, error_count)
    return jsonify(result)


if __name__ == "__main__":
    # Port 5001 so it doesn't clash with the Node backend on 4000
    app.run(host="0.0.0.0", port=5001, debug=False)