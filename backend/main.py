from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("advertising_model.pkl")

class AdData(BaseModel):
    TV: float
    Radio: float
    Newspaper: float

@app.post("/predict")
def predict(data: AdData):
    df = pd.DataFrame(
        [[data.TV, data.Radio, data.Newspaper]],
        columns=["TV", "Radio", "Newspaper"],
    )
    sales = model.predict(df)[0]
    return {"sales": round(float(sales), 2)}