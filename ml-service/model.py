# model.py — the brain of the ML service.
#
# Plain English explanation:
# Isolation Forest works like this: imagine you pick a random metric value
# and draw a line through it to "isolate" it from all other values.
# For normal values (that cluster together), it takes MANY random lines to
# isolate one. For anomalies (that are far from everything else), it only
# takes a FEW lines. So: "few lines to isolate = anomaly."
#
# We keep ONE model per server, because each server has its own normal
# baseline — Server-2 runs hotter than Server-1, so comparing them on
# one shared model would cause false alerts.

import numpy as np
from sklearn.ensemble import IsolationForest

# One model stored per server_id, updated as more data arrives
models = {}

# How many data points we collect before trusting the model enough to use it
MIN_SAMPLES_TO_TRAIN = 30

# Buffer of recent data points per server, used for training
data_buffer = {}


def add_data_point(server_id, cpu_pct, memory_pct, error_count):
    """Store one incoming metric in the buffer for this server."""
    if server_id not in data_buffer:
        data_buffer[server_id] = []

    data_buffer[server_id].append([cpu_pct, memory_pct, error_count])

    # Keep only the last 500 points — enough history without using too much memory
    if len(data_buffer[server_id]) > 500:
        data_buffer[server_id] = data_buffer[server_id][-500:]

    # Retrain the model every time we get 10 new data points
    if len(data_buffer[server_id]) >= MIN_SAMPLES_TO_TRAIN and len(data_buffer[server_id]) % 10 == 0:
        _train_model(server_id)


def _train_model(server_id):
    """Train (or retrain) the Isolation Forest for one server."""
    X = np.array(data_buffer[server_id])
    model = IsolationForest(
        contamination=0.05,  # we expect roughly 5% of data to be anomalies
        random_state=42
    )
    model.fit(X)
    models[server_id] = model


def predict(server_id, cpu_pct, memory_pct, error_count):
    """
    Returns a dict:
      { is_anomaly: bool, score: float, anomaly_type: str or None }

    If the model isn't trained yet (not enough data), returns is_anomaly=False
    so the system stays quiet until it has learned enough.
    """
    # Always add the new point to the buffer first
    add_data_point(server_id, cpu_pct, memory_pct, error_count)

    if server_id not in models:
        # Not enough data yet — stay quiet
        return {"is_anomaly": False, "score": 0.0, "anomaly_type": None}

    model = models[server_id]
    X = np.array([[cpu_pct, memory_pct, error_count]])

    # score_samples: more negative = more anomalous
    score = float(model.score_samples(X)[0])

    # predict returns -1 for anomaly, 1 for normal
    prediction = model.predict(X)[0]
    is_anomaly = prediction == -1

    anomaly_type = None
    if is_anomaly:
        # Figure out which metric looks most out of place
        if memory_pct > 80:
            anomaly_type = "memory_anomaly"
        elif cpu_pct > 85:
            anomaly_type = "cpu_anomaly"
        else:
            anomaly_type = "general_anomaly"

    return {
        "is_anomaly": is_anomaly,
        "score": round(score, 4),
        "anomaly_type": anomaly_type,
    }