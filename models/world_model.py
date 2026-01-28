import torch
import torch.nn as nn

class WorldModel(nn.Module):
    def __init__(self, z_dim=128, action_dim=4):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(z_dim + action_dim, 256),
            nn.ReLU(),
            nn.Linear(256, z_dim)
        )

    def forward(self, z, a):
        return self.net(torch.cat([z, a], dim=-1))
