## Core Principles

- Simplicity First: Make every change as simple as possible. Impact minimal code.
- For non-trivial changes: pause and ask "is there a more elegant way?"
- If a fix feels hacky: "Knowing everything I know now, implement the elegant solution". Skip this for simple, obvious fixes - don't over-engineer
- After Implementing Changes always Build and check for errors
- Simplicity First: Make every change as simple as possible. Impact minimal code.
- No Laziness: Find root causes. No temporary fixes. Senior developer standards.
- Minimal Impact: Changes should only touch what's necessary. Avoid introducing bugs.

## Programming Patterns

- Ensure Decoupling and Abstraction
- No hard coded values
- Concise one line comments explaining in plain terms. Sacrifice grammar for concision.

## Subagent Strategy

- Use subagents liberally to keep main context window clean
- Offload research, exploration, and parallel analysis to subagents
- For complex problems, throw more compute at it via subagents
- One task per subagent for focused execution

## Explanations

Explain in a logical flow where every point follows naturally from the one before it. Use a bullet list with nested bullets for explaining code step by step. Concise and plain terms, sacrifice grammar for concision.
