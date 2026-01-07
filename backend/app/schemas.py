from pydantic import BaseModel, Field
from typing import Literal, Optional

class PredictRequest(BaseModel):
    Reason: str
    Marital_status: str
    Title: str
    Spouse_title: Optional[str] = None
    Guarantee: str
    Insurance: str
    Housing: str
    Housing_type: str
    Job: str

    Children: int = Field(ge=0, le=20)
    Bank_seniority: int = Field(ge=0, le=80)
    Wages: float = Field(ge=0)
    Spouse_Wages: float = Field(ge=0)
    Family_count: int = Field(ge=1, le=30)
    Income_per_head: float = Field(ge=0)
    Rent: float = Field(ge=0)
    Age: int = Field(ge=18, le=100)
    Current_loans: float = Field(ge=0)
    Loan_Length: int = Field(ge=1, le=360)

class PredictResponse(BaseModel):
    decision: Literal["PEUT_REMBOURSER", "RISQUE"]
    probability: float
    risk_level: Literal["FAIBLE", "MOYEN", "ELEVEE"]
