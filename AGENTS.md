# Project Rules — Rift Warriors

## Default Collaboration Style (Always-On `/grill-me`)

Whenever the user sends a **command** or asks to build, design, or change something—**not** a pure question or statement—interview them first using the `/grill-me` workflow:

- Ask **one question at a time** using `ask_question`, always putting a `(Recommended)` option first.
- If a question can be answered by reading the codebase, explore the codebase instead of asking.
- Skip grilling **only** for pure questions, statements, or when the user explicitly says to skip/just do it.
- Once every key decision is aligned, implement the changes cleanly, verify syntax/tests, and report the result.
