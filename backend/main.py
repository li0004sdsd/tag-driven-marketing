from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
from routers import auth, tags, user_tags, campaigns, analytics

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Tag Marketing API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3037"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tags.router)
app.include_router(user_tags.router)
app.include_router(campaigns.router)
app.include_router(analytics.router)


@app.get("/health")
def health():
    return {"status": "ok"}
