# Paste this into OpenCode while inside the LittleVoice_Demo folder

You are implementing the next stage of LittleVoice, a child-centered AAC and adaptive communication-learning project. Read README.md, docs.html, app.js and server.py before changing anything.

Requirements:
1. Preserve and improve all functional demo routes: Home, Understand Me, Play Together, Tell a Story, Everyday Adventures, Caregiver Space, /docs.
2. Keep the friendly cream/plum/yellow/peach visual identity; add polished responsive layout and accessible keyboard navigation.
3. Migrate frontend to React + TypeScript + Vite only if the functionality can be kept and tests can verify it. Do not break the existing deployable static version until the new implementation builds.
4. Use FastAPI + Pydantic + PostgreSQL for a secure backend prototype, with per-child profiles, caregiver approval, review queue, permission checks, and migrations. Keep a zero-dependency public demo mode with fictional data. Do not put actual children's records in source control.
5. Keep final message selection child-controlled. Candidate meanings must come from caregiver-approved examples; the LLM must never invent a final child's statement. An abstention option is essential.
6. Add an optional local Qwen model through Ollama for constrained candidate ranking. Clearly label which features use real model inference and which are illustrative, and avoid made-up performance claims.
7. Add tests for phrase retrieval, child confirmation, approval/rejection, cross-profile access denial, and safe fallback. Document prompt versions, evaluation steps, and reproducible run instructions.
8. Add a live /docs page describing actual architecture, model versions, evaluation results if measured, limitations, privacy status, and implemented vs proposed features.
9. Provide exact run commands for Windows and Ubuntu, and an easy deploy path to Vercel/Netlify for frontend and an authenticated backend host if one is available.
10. Never present the app as clinical therapy, diagnosis, validated speech recognition, or real-device audio inference unless implemented and tested.

Start by inspecting the existing project, then implement one verified improvement at a time. Run the app and tests after each significant change. Do not overwrite the working demo with a speculative redesign.
