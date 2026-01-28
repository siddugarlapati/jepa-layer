import torch.nn as nn
import torch

class Mastery(nn.Module):
    def __init__(self, z_dim=128):
        super().__init__()
        self.linear = nn.Linear(z_dim, 1)

    def forward(self, z):
        return torch.sigmoid(self.linear(z))
