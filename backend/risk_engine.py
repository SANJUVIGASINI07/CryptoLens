def calculate_risk(features):
    score = 0
    indicators = []

    transaction_count = features["transaction_count"]
    incoming = features["incoming_transactions"]
    outgoing = features["outgoing_transactions"]
    counterparties = features["unique_counterparties"]
    average_gap = features["average_transaction_gap_seconds"]

    # High transaction activity
    if transaction_count >= 100:
        score += 20
        indicators.append(
            "High transaction activity detected"
        )

    # Large number of counterparties
    if counterparties >= 10:
        score += 20
        indicators.append(
            "Large number of unique counterparties"
        )
    elif counterparties >= 5:
        score += 10
        indicators.append(
            "Multiple wallet counterparties detected"
        )

    # Rapid transaction activity
    if average_gap > 0 and average_gap < 300:
        score += 25
        indicators.append(
            "Rapid transaction activity detected"
        )

    # One-sided transaction pattern
    if incoming >= 50 and outgoing == 0:
        score += 15
        indicators.append(
            "One-sided incoming transaction pattern"
        )

    # Ensure maximum score is 100
    score = min(score, 100)

    if score >= 61:
        risk_level = "HIGH"
    elif score >= 31:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "risk_score": score,
        "risk_level": risk_level,
        "indicators": indicators
    }