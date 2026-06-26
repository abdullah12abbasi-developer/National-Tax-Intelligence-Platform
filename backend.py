from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import datetime
import hashlib
import hmac
import jwt
import uvicorn

app = FastAPI(title="FBR GRAPHAI API v2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "fbr-graphai-secret-2024"
ALGORITHM = "HS256"
TOKEN_EXPIRY = 480  # minutes


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def verify_password(password: str, stored_hash: str) -> bool:
    return hmac.compare_digest(hash_password(password), stored_hash)


# --- DATA STORE ---
hashed_pass = hash_password("fbr@1234")
OFFICERS = {
    "ahmed.khan": {
        "password": hashed_pass,
        "role": "admin",
        "division": "FBR HQ",
        "mfa_enabled": True,
        "name": "Ahmed Khan",
        "email": "ahmed.khan@fbr.gov.pk",
        "phone": "+92 300 1234567",
        "sessions": []
    }
}

OTP_STORE = {}
CASES = {}
session_counter = 1

# --- MODELS ---
class LoginRequest(BaseModel):
    officer_id: str
    password: str
    division: str

class ForgotPasswordRequest(BaseModel):
    officer_id: str
    email: str

class VerifyOTPRequest(BaseModel):
    officer_id: str
    otp: str

class ResetPasswordRequest(BaseModel):
    officer_id: str
    new_password: str

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    division: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None

class CaseCreate(BaseModel):
    title: str
    description: str

class CaseNote(BaseModel):
    note: str

class CaseStatusUpdate(BaseModel):
    status: str

# --- DEPENDENCIES ---
def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid token")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        officer_id = payload.get("sub")
        if officer_id not in OFFICERS:
            raise HTTPException(status_code=401, detail="User not found")
        return officer_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# --- AUTH ENDPOINTS ---
@app.post("/api/v1/auth/login")
def login(req: LoginRequest):
    user = OFFICERS.get(req.officer_id)
    if not user or not verify_password(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # In a real app, division might be checked against user["division"]
    
    token_data = {
        "sub": req.officer_id,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(minutes=TOKEN_EXPIRY)
    }
    token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)
    
    global session_counter
    session_id = str(session_counter)
    session_counter += 1
    
    user["sessions"].append({
        "id": session_id,
        "device": "Chrome / macOS",
        "ip": "192.168.1.100",
        "location": "Islamabad, PK",
        "last_active": datetime.datetime.utcnow().isoformat(),
        "status": "Active"
    })
    
    return {"token": token, "token_type": "bearer", "mfa_required": user["mfa_enabled"]}

@app.post("/api/v1/auth/forgot-password")
def forgot_password(req: ForgotPasswordRequest):
    if req.officer_id in OFFICERS: # Simplified check
        OTP_STORE[req.officer_id] = "123456" # Mock OTP
    return {"message": "If the details are correct, an OTP has been sent."}

@app.post("/api/v1/auth/verify-otp")
def verify_otp(req: VerifyOTPRequest):
    if OTP_STORE.get(req.officer_id) == req.otp:
        return {"message": "OTP verified"}
    raise HTTPException(status_code=400, detail="Invalid OTP")

@app.post("/api/v1/auth/reset-password")
def reset_password(req: ResetPasswordRequest):
    if req.officer_id in OFFICERS:
        OFFICERS[req.officer_id]["password"] = hash_password(req.new_password)
        OTP_STORE.pop(req.officer_id, None)
        return {"message": "Password reset successful"}
    raise HTTPException(status_code=400, detail="User not found")

@app.post("/api/v1/auth/logout")
def logout(current_user: str = Depends(get_current_user)):
    return {"message": "Logged out successfully"}

@app.put("/api/v1/auth/change-password")
def change_password(req: ChangePasswordRequest, current_user: str = Depends(get_current_user)):
    user = OFFICERS[current_user]
    if not verify_password(req.current_password, user["password"]):
        raise HTTPException(status_code=400, detail="Incorrect current password")
    user["password"] = hash_password(req.new_password)
    return {"message": "Password updated successfully"}

@app.post("/api/v1/auth/mfa/toggle")
def toggle_mfa(current_user: str = Depends(get_current_user)):
    user = OFFICERS[current_user]
    user["mfa_enabled"] = not user["mfa_enabled"]
    return {"mfa_enabled": user["mfa_enabled"]}

@app.get("/api/v1/auth/sessions")
def get_sessions(current_user: str = Depends(get_current_user)):
    return OFFICERS[current_user]["sessions"]

@app.delete("/api/v1/auth/sessions")
def revoke_all_sessions(current_user: str = Depends(get_current_user)):
    OFFICERS[current_user]["sessions"] = []
    return {"message": "All sessions revoked"}

@app.delete("/api/v1/auth/sessions/{session_id}")
def revoke_session(session_id: str, current_user: str = Depends(get_current_user)):
    user = OFFICERS[current_user]
    user["sessions"] = [s for s in user["sessions"] if s["id"] != session_id]
    return {"message": "Session revoked"}

# --- USER ENDPOINTS ---
@app.get("/api/v1/user/profile")
def get_profile(current_user: str = Depends(get_current_user)):
    user = OFFICERS[current_user]
    return {
        "officer_id": current_user,
        "name": user["name"],
        "division": user["division"],
        "email": user["email"],
        "phone": user["phone"],
        "role": user["role"],
        "mfa_enabled": user["mfa_enabled"]
    }

@app.patch("/api/v1/user/profile")
def update_profile(req: ProfileUpdate, current_user: str = Depends(get_current_user)):
    user = OFFICERS[current_user]
    if req.name is not None: user["name"] = req.name
    if req.division is not None: user["division"] = req.division
    if req.email is not None: user["email"] = req.email
    if req.phone is not None: user["phone"] = req.phone
    return {"message": "Profile updated successfully"}

# --- DASHBOARD ENDPOINTS ---
@app.get("/api/v1/dashboard/stats")
def get_dashboard_stats(current_user: str = Depends(get_current_user)):
    return {
        "citizens": 5000,
        "linked_records": 30546,
        "high_risk": 3037,
        "critical": 1793,
        "non_filers": 1421,
        "est_recovery_pkr_million": 8525,
        "live": True
    }

# --- CASES ENDPOINTS ---
@app.post("/api/v1/cases")
def create_case(req: CaseCreate, current_user: str = Depends(get_current_user)):
    case_id = f"CASE-{len(CASES)+1:04d}"
    CASES[case_id] = {
        "id": case_id,
        "title": req.title,
        "description": req.description,
        "status": "Open",
        "notes": [],
        "created_by": current_user
    }
    return CASES[case_id]

@app.get("/api/v1/cases")
def get_cases(current_user: str = Depends(get_current_user)):
    return list(CASES.values())

@app.get("/api/v1/cases/{case_id}")
def get_case(case_id: str, current_user: str = Depends(get_current_user)):
    if case_id not in CASES:
        raise HTTPException(status_code=404, detail="Case not found")
    return CASES[case_id]

@app.post("/api/v1/cases/{case_id}/notes")
def add_case_note(case_id: str, req: CaseNote, current_user: str = Depends(get_current_user)):
    if case_id not in CASES:
        raise HTTPException(status_code=404, detail="Case not found")
    CASES[case_id]["notes"].append({"author": current_user, "note": req.note, "date": datetime.datetime.utcnow().isoformat()})
    return {"message": "Note added"}

@app.patch("/api/v1/cases/{case_id}/status")
def update_case_status(case_id: str, req: CaseStatusUpdate, current_user: str = Depends(get_current_user)):
    if case_id not in CASES:
        raise HTTPException(status_code=404, detail="Case not found")
    CASES[case_id]["status"] = req.status
    return {"message": "Status updated"}

# --- HEALTH ---
@app.get("/api/v1/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run("backend:app", host="0.0.0.0", port=8000, reload=False)
