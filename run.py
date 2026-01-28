from tutor_loop import tutor_step

print("JEPA Tutor (local llama3.2) ready. Type 'exit' to quit.\n")

while True:
    user = input("You: ")
    if user == "exit":
        break

    reply = tutor_step(user)
    print("\nTutor:", reply, "\n")
