from __future__ import annotations

from dataclasses import dataclass

import pulp


@dataclass
class RoadRepairCandidate:
    road_id: str
    estimated_cost: float
    priority_score: float


class BudgetOptimizer:
    def optimize(self, budget: float, candidates: list[RoadRepairCandidate]) -> list[RoadRepairCandidate]:
        if budget <= 0 or not candidates:
            return []

        prob = pulp.LpProblem("spms_budget", pulp.LpMaximize)
        x = {c.road_id: pulp.LpVariable(f"x_{c.road_id}", 0, 1, cat="Binary") for c in candidates}

        prob += pulp.lpSum([c.priority_score * x[c.road_id] for c in candidates])
        prob += pulp.lpSum([c.estimated_cost * x[c.road_id] for c in candidates]) <= float(budget)

        prob.solve(pulp.PULP_CBC_CMD(msg=False))

        selected: list[RoadRepairCandidate] = []
        for c in candidates:
            if pulp.value(x[c.road_id]) >= 0.5:
                selected.append(c)
        return selected
