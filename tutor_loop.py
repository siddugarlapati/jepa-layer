import torch
from llm.ollama_llm import OllamaLLM
from encoders.embedder import Embedder
from models.projector import Projector
from models.world_model import WorldModel
from models.mastery import Mastery
from planner.planner import plan
from memory.memory import Memory

llm = OllamaLLM()
embedder = Embedder()
projector = Projector()
world_model = WorldModel()
mastery = Mastery()
memory = Memory()

z_prev = None

def tutor_step(user_text):
    global z_prev

    with torch.no_grad():
        e = embedder.encode(user_text)
        z = projector(e)

    if z_prev is None:
        z_prev = z

    action = plan(z_prev, world_model, mastery)

    prompt = f"""
You are an adaptive AI tutor.

Action: {action}

Rules:
- ask: ask ONE diagnostic question
- explain: explain simply step-by-step
- hint: give only a hint
- backtrack: teach prerequisite

Student answer:
"{user_text}"
"""

    reply = llm.generate(prompt)

    memory.add({
        "input": user_text,
        "action": action
    })

    z_prev = z
    return reply
