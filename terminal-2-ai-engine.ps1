# TERMINAL 2: AI Engine
# Copy and paste this entire block into PowerShell Terminal 2

cd d:\projects\SIH\ai-engine
.\venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
