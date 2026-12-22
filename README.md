# JEPA Tutor — local AI tutoring prototype

A research-oriented tutoring prototype with embeddings, memory and a local language model. A Python command-line entry point and FastAPI interface are paired with a Next.js/React frontend.

## Structure

- [run.py](run.py): interactive CLI.
- [api.py](api.py): chat, reset and health endpoints.
- [tutor_loop.py](tutor_loop.py): tutoring workflow.
- [encoders/](encoders/), [models/](models/), [planner/](planner/), [memory/](memory/): experimental components.
- [frontend/](frontend/): Next.js UI, with dependency manifest and lockfile.

## Development status

The Python dependency list includes Torch, sentence-transformers and Chroma; FastAPI/Uvicorn also need to be installed for the API. The CLI references local Llama 3.2. Full end-to-end model and frontend tests are pending. Use a clean environment with synthetic tutoring examples only, rather than the checked-in local memory files or database.

No public deployment is verified. This is not a validated JEPA model implementation, production tutoring system or student data service. Do not expose unauthenticated chat/reset endpoints publicly; the current state and CORS require isolation and security review first.
