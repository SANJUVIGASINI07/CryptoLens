from collections import Counter
from datetime import datetime


def analyze_transactions(address, transactions):
    address = address.lower()

    incoming = []
    outgoing = []
    counterparties = []

    for tx in transactions:
        sender = tx["from"].lower()
        receiver = tx["to"].lower() if tx.get("to") else ""

        value_eth = int(tx["value"]) / 10**18
        timestamp = int(tx["timeStamp"])

        if receiver == address:
            incoming.append({
                "value": value_eth,
                "timestamp": timestamp,
                "from": sender
            })
            counterparties.append(sender)

        elif sender == address:
            outgoing.append({
                "value": value_eth,
                "timestamp": timestamp,
                "to": receiver
            })
            counterparties.append(receiver)

    all_timestamps = [
        tx["timestamp"]
        for tx in incoming + outgoing
    ]

    time_gaps = []

    if len(all_timestamps) > 1:
        sorted_times = sorted(all_timestamps)

        for i in range(1, len(sorted_times)):
            gap = sorted_times[i] - sorted_times[i - 1]
            time_gaps.append(gap)

    average_gap = (
        sum(time_gaps) / len(time_gaps)
        if time_gaps
        else 0
    )

    total_incoming = sum(tx["value"] for tx in incoming)
    total_outgoing = sum(tx["value"] for tx in outgoing)

    unique_counterparties = len(set(counterparties))

    return {
        "address": address,
        "transaction_count": len(transactions),
        "incoming_transactions": len(incoming),
        "outgoing_transactions": len(outgoing),
        "total_incoming_eth": round(total_incoming, 6),
        "total_outgoing_eth": round(total_outgoing, 6),
        "unique_counterparties": unique_counterparties,
        "average_transaction_gap_seconds": round(average_gap, 2)
    }