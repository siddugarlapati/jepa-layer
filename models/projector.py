import torch.nn as nn

class Projector(nn.Module):
    def __init__(self, in_dim=768, z_dim=128):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, 256),
            nn.ReLU(),
            nn.Linear(256, z_dim),
            nn.LayerNorm(z_dim)
        )

    def forward(self, x):
        return self.net(x)
