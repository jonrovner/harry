# Architecture (Local‑First)

## High Level

```txt
React SPA

HAR Upload
    ↓
Parser
Normalizer
Classifier
Protocol Detector
Provider Detector
Token Analyzer
Cookie Analyzer
SAML Analyzer
Rule Engine
Findings
Sanitizer

     ↓ optional
AI Provider Layer
(BYO API Key)
```

## Stack

Frontend:

- React
- TypeScript
- Zustand
- TanStack Query
- Tailwind

Libraries:

- jose
- fast-xml-parser
- zod

## Folder Structure

```txt
src/

components/
engine/
  parser/
  classifiers/
  analyzers/
  rules/
  sanitizer/
  ai/

store/
types/
```

## AI Model

User enables AI explicitly.

Supported providers:

- OpenAI
- Anthropic
- Ollama

Only sanitized findings leave browser.
