---
'@mlightcad/cad-llm-plugin': minor
---

Add `acapLlmSetHttpTransport` so hosts can route LLM model discovery and model requests through an injectable fetch implementation (for example, a native HTTP transport in a desktop shell). The browser default is kept when no transport is installed.
