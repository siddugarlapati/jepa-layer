from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from tutor_loop import tutor_step, reset_tutor
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str
    mastery: float

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        result = tutor_step(request.message)
        return ChatResponse(reply=result["reply"], mastery=result["mastery"])

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/reset")
async def reset():
    reset_tutor()
    return {"message": "Session reset successful"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
