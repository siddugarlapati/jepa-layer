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

def reset_tutor():
    global z_prev
    z_prev = None

def tutor_step(user_text):
    global z_prev

    with torch.no_grad():
        e = embedder.encode(user_text)
        z = projector(e)

    # Plan based on the NEW state (what the student just said)
    action = plan(z, world_model, mastery)

    # RAG: Retrieve context from history
    past_context = vector_memory.search(user_text, top_k=3)
    context_str = "\n".join([f"- {c}" for c in past_context]) if past_context else "No prior relevant context."

    prompt = f"""
You are an adaptive AI tutor.

Relevant Chat History/Context (may be empty or from previous topics):
{context_str}

Current Pedagogical Action: {action}

Student's Latest Message:
"{user_text}"

Rules:
1. If the student has switched topics (e.g., from trees to calculus), IGNORE the old context and follow the new topic.
2. Follow the Current Pedagogical Action:
   - ask: ask ONE diagnostic question about the current topic
   - explain: explain simply step-by-step
   - hint: give only a hint
   - backtrack: teach a prerequisite concept
3. Use the history only if it's relevant to the current topic.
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

