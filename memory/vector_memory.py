import chromadb
from chromadb.config import Settings
import uuid

class VectorMemory:
    def __init__(self, collection_name="chat_history", persist_directory="./chroma_db"):
        self.client = chromadb.PersistentClient(path=persist_directory)
        self.collection = self.client.get_or_create_collection(name=collection_name)

    def add(self, text, metadata=None):
        """Adds a text entry to the vector store.
        Note: chromadb will use its default embedding function (all-MiniLM-L6-v2) 
        if none is provided. For consistency, we could use our Embedder, 
        but for simple history RAG, the default is often sufficient and faster."""
        self.collection.add(
            documents=[text],
            metadatas=[metadata] if metadata else [{"source": "tutor_loop"}],
            ids=[str(uuid.uuid4())]
        )

    def search(self, query, top_k=3):
        """Searches for relevant past interactions."""
        results = self.collection.query(
            query_texts=[query],
            n_results=top_k
        )
        # Returns a list of documents (the actual text)
        if results and results['documents']:
            return results['documents'][0]
        return []
