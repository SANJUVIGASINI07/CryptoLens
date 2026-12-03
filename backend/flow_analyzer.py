def build_fund_flow(address, transactions):
    address = address.lower()

    flows = []

    for tx in transactions:
        sender = tx["from"].lower()
        receiver = tx["to"].lower() if tx.get("to") else None

        if not receiver:
            continue

        value_eth = int(tx["value"]) / 10**18

        if sender == address:
            direction = "OUTGOING"
        elif receiver == address:
            direction = "INCOMING"
        else:
            continue

        flows.append({
            "from": sender,
            "to": receiver,
            "value_eth": round(value_eth, 6),
            "hash": tx["hash"],
            "block": int(tx["blockNumber"]),
            "timestamp": int(tx["timeStamp"]),
            "direction": direction
        })

    return flows