from __future__ import annotations


def risk_to_color(risk_score: float) -> str:
    r = float(max(0.0, min(100.0, risk_score)))
    if r < 35.0:
        return "green"
    if r < 70.0:
        return "yellow"
    return "red"
