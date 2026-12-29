
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from groq import Groq
from database import SessionLocal, ChatHistory
import os
load_dotenv()

app = FastAPI(title="SYNTRIX AI API")

app.add_middleware(
    CORSMiddleware,
allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://192.168.1.13:5173",
    "https://syntrix-ai-frontend.onrender.com",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


class TaskRequest(BaseModel):
    message: str
    agent: str = "Analysis Agent"


@app.get("/")
def home():
    return {
        "message": "SYNTRIX AI backend is running!",
        "status": "online"
    }



@app.post("/api/ask")
def ask_ai(request: TaskRequest):
    try:
        agent_prompts = {
            "Research Agent": (
                "You are a Research Agent. "
                "Provide detailed research, facts, insights "
                "and structured explanations."
            ),

            "Analysis Agent": (
                "You are an Analysis Agent. "
                "Analyse information, identify patterns, "
                "and provide logical conclusions."
            ),

            "Creative Agent": (
                "You are a Creative Agent. "
                "Generate innovative ideas, creative solutions "
                "and original suggestions."
            ),

            "Execution Agent": (
                "You are an Execution Agent. "
                "Break tasks into actionable steps and "
                "provide practical solutions."
            )
        }

        system_prompt = agent_prompts.get(
            request.agent,
            agent_prompts["Analysis Agent"]
        )

        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": request.message
                }
            ],
            max_tokens=1024
        )

        

        answer = response.choices[0].message.content

        db = SessionLocal()
        try:
            chat = ChatHistory(
                agent=request.agent,
                question=request.message,
                answer=answer
            )
            db.add(chat)
            db.commit()
        finally:
            db.close()
        return {
            "success": True,
            "agent": request.agent,
           "response": answer
        }

    except Exception as error:
        return {
            "success": False,
            "error": str(error)
        }
      
@app.get("/api/history")
def get_history():
    db = SessionLocal()
    try:
        chats = db.query(ChatHistory).order_by(
            ChatHistory.created_at.desc()
        ).all()

        return {
            "success": True,
            "history": [
                {
                    "id": chat.id,
                    "agent": chat.agent,
                    "question": chat.question,
                    "answer": chat.answer,
                    "created_at": chat.created_at.isoformat()
                }
                for chat in chats
            ]
        }
    finally:
        db.close()
