from fastapi import FastAPI
from routes import auth  # adjust import based on your structure

app = FastAPI()

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
