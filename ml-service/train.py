# train.py — pre-warms each server's model with some fake "normal" data
# so the model isn't completely blind when the first real metrics arrive.
#
# Think of it like showing a new security guard 100 photos of normal-looking
# visitors before their first shift, so they have some idea what normal looks like.
#
# This runs ONCE when the ML service starts (called from app.py).
# It doesn't connect to Postgres — it just generates fake-but-realistic numbers.

import numpy as np
from model import add_data_point, _train_model

# Must match the server IDs in your database (seeded in 001_schema.sql)
SERVER_IDS = [1, 2, 3, 4]

# Baselines matching servers.config.js in the simulator
BASELINES = {
    1: {"cpu": 30, "memory": 40},
    2: {"cpu": 50, "memory": 55},
    3: {"cpu": 35, "memory": 45},
    4: {"cpu": 60, "memory": 50},
}

def pre_warm_models(n_samples=100):
    """Generate n_samples of fake-normal data for each server and train models."""
    print("Pre-warming ML models with synthetic normal data...")
    rng = np.random.default_rng(seed=42)

    for server_id in SERVER_IDS:
        baseline = BASELINES[server_id]
        for _ in range(n_samples):
            cpu = baseline["cpu"] + rng.normal(0, 5)
            memory = baseline["memory"] + rng.normal(0, 4)
            errors = 0 if rng.random() > 0.05 else int(rng.integers(1, 3))

            cpu = float(np.clip(cpu, 0, 100))
            memory = float(np.clip(memory, 0, 100))

            add_data_point(server_id, cpu, memory, errors)

        _train_model(server_id)
        print(f"  Server-{server_id} model ready ({n_samples} samples)")

    print("All models pre-warmed and ready.")