import torch
from llm.ollama_llm import OllamaLLM
from encoders.embedder import Embedder
from models.projector import Projector
from models.world_model import WorldModel
from models.mastery import Mastery
from planner.planner import plan
from memory.memory import Memory
from memory.vector_memory import VectorMemory

llm = OllamaLLM()
embedder = Embedder()
projector = Projector()
world_model = WorldModel()
mastery = Mastery()
memory = Memory()
vector_memory = VectorMemory()

z_prev = None

def tutor_step(user_text):
    global z_prev

    with torch.no_grad():
        e = embedder.encode(user_text)
        z = projector(e)

    if z_prev is None:
        z_prev = z

    action = plan(z_prev, world_model, mastery)

    # RAG: Retrieve context from history
    past_context = vector_memory.search(user_text, top_k=3)
    context_str = "\n".join([f"- {c}" for c in past_context]) if past_context else "No prior relevant context."

    prompt = f"""
You are an adaptive AI tutor.

Relevant Chat History/Context:
{context_str}

Current Action to take: {action}

Rules:
- ask: ask ONE diagnostic question
- explain: explain simply step-by-step
- hint: give only a hint
- backtrack: teach prerequisite
- Use the context to stay on topic and avoid repeating yourself or hallucinating.

Student answer:
"{user_text}"
"""

    reply = llm.generate(prompt)

    # Save to both memories
    memory.add({
        "input": user_text,
        "action": action
    })
    vector_memory.add(f"Student: {user_text}\nTutor Action: {action}\nTutor Reply: {reply}")

    # Calculate mastery
    with torch.no_grad():
        mastery_score = mastery(z).item()

    z_prev = z
    return {
        "reply": reply,
        "mastery": mastery_score
    }

