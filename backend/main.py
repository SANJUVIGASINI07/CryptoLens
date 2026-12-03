
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from explorer import get_transactions
from analyzer import analyze_transactions
from risk_engine import calculate_risk
from flow_analyzer import build_fund_flow
from tracer import trace_wallet


# --------------------------------------------------
# TRACE-X APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="TRACE-X",
    description="AI-Powered Cryptocurrency Forensic Investigation Platform",
    version="1.0.0"
)


# --------------------------------------------------
# CORS
# Allows the frontend to communicate with FastAPI
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# REQUEST MODEL
# --------------------------------------------------

class WalletRequest(BaseModel):
    wallet: str


# --------------------------------------------------
# ROOT ENDPOINT
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "project": "TRACE-X",
        "status": "online",
        "message": "Crypto Forensic Intelligence Platform"
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


# --------------------------------------------------
# MAIN FORENSIC ANALYSIS ENDPOINT
# --------------------------------------------------

@app.post("/analyze")
def analyze_wallet(request: WalletRequest):

    wallet = request.wallet.strip().lower()

    # Validate Ethereum address
    if not wallet.startswith("0x") or len(wallet) != 42:
        raise HTTPException(
            status_code=400,
            detail="Invalid Ethereum wallet address"
        )

    try:

        # ------------------------------------------
        # 1. GET REAL BLOCKCHAIN TRANSACTIONS
        # ------------------------------------------

        transactions = get_transactions(wallet)

        if not transactions:
            raise HTTPException(
                status_code=404,
                detail="No transactions found for this wallet"
            )


        # ------------------------------------------
        # 2. EXTRACT FORENSIC FEATURES
        # ------------------------------------------

        features = analyze_transactions(
            wallet,
            transactions
        )


        # ------------------------------------------
        # 3. CALCULATE EXPLAINABLE RISK
        # ------------------------------------------

        risk = calculate_risk(
            features
        )


        # ------------------------------------------
        # 4. BUILD DIRECT FUND FLOWS
        # ------------------------------------------

        flows = build_fund_flow(
            wallet,
            transactions
        )


        # ------------------------------------------
        # 5. TRACE CONNECTED WALLETS
        # ------------------------------------------

        trace = trace_wallet(
            wallet,
            max_depth=1,
            max_transactions=5
        )


        # ------------------------------------------
        # 6. RETURN COMPLETE INVESTIGATION
        # ------------------------------------------

        return {

            "wallet": wallet,

            "analysis": features,

            "risk": risk,

            "fund_flows": flows[:50],

            "network": {
                "nodes": trace["nodes"],
                "edges": trace["edges"][:50],
                "depth": trace["depth"]
            }

        }


    except HTTPException:
        raise


    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

