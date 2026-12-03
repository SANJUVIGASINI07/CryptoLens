

\# CryptoLens

\### Blockchain-Powered Cryptocurrency Fraud Detection and Forensic Wallet Tracing



CryptoLens is a blockchain intelligence platform designed to analyze Ethereum wallet activity, identify potentially suspicious transaction patterns, and trace the movement of cryptocurrency across connected wallets.



The platform combines blockchain transaction retrieval, behavioral analysis, rule-based risk assessment, and fund-flow visualization to support transparent and explainable cryptocurrency investigations.



\---



\## Overview



Blockchain transactions are publicly accessible, but investigating suspicious wallet activity requires analyzing large volumes of transaction data and understanding how funds move between addresses.



CryptoLens addresses this challenge through a unified investigation dashboard that transforms raw blockchain transaction records into structured wallet insights and visual representations of fund movement.



\## Key Features



\- \*\*Ethereum Wallet Analysis:\*\* Retrieve and examine available transaction history for a given wallet address.

\- \*\*Transaction Behavior Analysis:\*\* Analyze incoming and outgoing transactions, transaction volume, and wallet interactions.

\- \*\*Risk Scoring Engine:\*\* Calculate explainable risk scores using predefined behavioral indicators.

\- \*\*Fund Flow Analysis:\*\* Identify and visualize direct cryptocurrency transfers between wallet addresses.

\- \*\*Wallet Tracing:\*\* Explore connected wallet addresses through a limited transaction-tracing process.

\- \*\*Investigation Dashboard:\*\* Present wallet statistics, risk indicators, transaction details, and fund-flow visualizations in one interface.



\## System Architecture



CryptoLens follows a modular client-server architecture.



1\. \*\*Frontend Layer:\*\* Accepts wallet addresses and displays investigation results through an interactive dashboard.

2\. \*\*Backend Layer:\*\* Processes requests and coordinates transaction retrieval, analysis, risk assessment, and wallet tracing.

3\. \*\*Blockchain Data Layer:\*\* Retrieves Ethereum transaction records using the Etherscan API.

4\. \*\*Analysis Layer:\*\* Processes transaction data and generates wallet insights, risk indicators, and fund-flow information.



\## Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | HTML, CSS, JavaScript |

| Backend | Python, FastAPI |

| Blockchain Data | Etherscan API V2 |

| Blockchain Connectivity | Web3.py |

| API Server | Uvicorn |

| Development Tools | Git, GitHub |



\## Project Structure



```text

CryptoLens/

│

├── backend/

│   ├── main.py

│   ├── analyzer.py

│   ├── blockchain.py

│   ├── explorer.py

│   ├── flow\_analyzer.py

│   ├── risk\_engine.py

│   └── tracer.py

│

├── frontend/

│   ├── index.html

│   ├── style.css

│   ├── app.js

│   └── package-lock.json

│

├── data/

├── ml/

├── .gitignore

└── README.md

```



\## Application Workflow



1\. \*\*Wallet Input:\*\* The user submits an Ethereum wallet address for investigation.

2\. \*\*Data Retrieval:\*\* The backend retrieves available transaction records through the Etherscan API.

3\. \*\*Transaction Analysis:\*\* The system examines transaction activity, incoming and outgoing values, and wallet interactions.

4\. \*\*Risk Assessment:\*\* A rule-based engine evaluates selected behavioral indicators and calculates a risk score.

5\. \*\*Fund Flow Tracing:\*\* The system identifies direct fund transfers and explores connected wallet addresses within its configured tracing limits.

6\. \*\*Result Visualization:\*\* The dashboard presents the analysis, risk assessment, and fund-flow information.



\## Getting Started



\### Prerequisites



\- Python 3.10 or later

\- Git

\- An Etherscan API key

\- A modern web browser



\### 1. Clone the Repository



```bash

git clone https://github.com/SANJUVIGASINI07/CryptoLens.git

cd CryptoLens

```



\### 2. Configure the Backend



```bash

cd backend

python -m venv venv

venv\\Scripts\\activate

```



Install the required dependencies:



```bash

pip install fastapi uvicorn requests web3 python-dotenv

```



\### 3. Configure Environment Variables



Create a `.env` file inside the `backend` directory:



```env

ETHERSCAN\_API\_KEY=your\_api\_key\_here

```



Use your own API key. Never commit `.env` files or expose API credentials in source code.



\### 4. Run the Backend



```bash

uvicorn main:app --reload

```



The backend will be available at:



`http://127.0.0.1:8000`



Interactive API documentation:



`http://127.0.0.1:8000/docs`



\### 5. Run the Frontend



Open a separate terminal:



```bash

cd frontend

python -m http.server 5500

```



Open the application:



`http://localhost:5500`



\## Current Implementation Scope



The current implementation provides:



\- Ethereum normal transaction retrieval.

\- Incoming and outgoing transaction analysis.

\- Rule-based wallet risk scoring.

\- Direct ETH fund-flow construction.

\- Limited first-hop connected-wallet tracing.

\- An integrated investigation dashboard.



\## Limitations



\- Transaction retrieval is currently limited to the configured API request and pagination settings.

\- Internal transactions and token transfers are not comprehensively covered.

\- Wallet tracing is currently limited by configured depth and transaction-count constraints.

\- Risk scores are heuristic indicators and do not establish that a wallet is fraudulent.

\- Exchange attribution and identity verification are not currently implemented.

\- Machine learning-based classification is not part of the verified current implementation.



\## Future Enhancements



\- Multi-hop transaction tracing and deeper fund-flow analysis.

\- Internal transaction and ERC-20 token transfer support.

\- Exchange and service address attribution.

\- Advanced behavioral anomaly detection.

\- Machine learning-assisted risk assessment.

\- Structured forensic report generation.

\- Expanded transaction indexing and historical analysis.



\## Disclaimer



CryptoLens is an experimental blockchain investigation and analysis project. Its risk scores and behavioral indicators are intended for investigative assistance only and should not be treated as definitive evidence of fraudulent activity.



\## Author



\*\*SANJUVIGASINI07\*\*



GitHub: \[github.com/SANJUVIGASINI07](https://github.com/SANJUVIGASINI07)



\---



\*\*CryptoLens — Turning Blockchain Transactions into Investigative Intelligence.\*\*



