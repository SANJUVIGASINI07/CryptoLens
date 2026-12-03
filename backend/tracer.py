from explorer import get_transactions


def trace_wallet(address, max_depth=2, max_transactions=20):
    address = address.lower()

    visited = set()
    edges = []
    queue = [(address, 0)]

    while queue:
        current_address, depth = queue.pop(0)

        if current_address in visited:
            continue

        if depth > max_depth:
            continue

        visited.add(current_address)

        try:
            transactions = get_transactions(current_address)
        except Exception as e:
            print(f"Could not retrieve {current_address}: {e}")
            continue

        # Limit transactions so tracing remains fast
        transactions = transactions[:max_transactions]

        for tx in transactions:
            sender = tx["from"].lower()
            receiver = tx["to"].lower() if tx.get("to") else None

            if not receiver:
                continue

            if sender == current_address:
                next_wallet = receiver
            elif receiver == current_address:
                next_wallet = sender
            else:
                continue

            edge = {
                "from": sender,
                "to": receiver,
                "value_eth": round(
                    int(tx["value"]) / 10**18,
                    6
                ),
                "hash": tx["hash"],
                "block": int(tx["blockNumber"]),
                "depth": depth
            }

            edges.append(edge)

            # Continue tracing only if we haven't reached max depth
            if depth < max_depth and next_wallet not in visited:
                queue.append((next_wallet, depth + 1))

    return {
        "target": address,
        "nodes": list(visited),
        "edges": edges,
        "depth": max_depth
    }