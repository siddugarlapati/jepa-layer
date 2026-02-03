import json

class Memory:
    def __init__(self, path="memory.json"):
        self.path = path
        self.data = []
        try:
            with open(self.path, "r") as f:
                self.data = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            self.data = []

    def add(self, record):
        self.data.append(record)
        with open(self.path, "w") as f:
            json.dump(self.data, f, indent=2)
