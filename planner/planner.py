import torch

ACTIONS = ["ask", "explain", "hint", "backtrack"]

def one_hot(a):
    v = torch.zeros(4)
    v[ACTIONS.index(a)] = 1
    return v.unsqueeze(0)

def plan(z, world_model, mastery):
    best_action = None
    best_score = -1e9

    with torch.no_grad():
        for a in ACTIONS:
            z_hat = world_model(z, one_hot(a))
            score = mastery(z_hat).item()

            if score > best_score:
                best_score = score
                best_action = a

    return best_action
