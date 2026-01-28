from sentence_transformers import SentenceTransformer
import torch

class Embedder:
    def __init__(self):
        self.model = SentenceTransformer("intfloat/e5-base")

    def encode(self, text):
        with torch.no_grad():
            emb = self.model.encode(text, convert_to_tensor=True)
        return emb.clone().detach().unsqueeze(0)

