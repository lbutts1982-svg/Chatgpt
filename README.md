# Alcohol ID Training Simulator

A browser-based simulator that trains cashiers on:

- Detecting fake or altered IDs via multi-point checks.
- Verifying whether a customer is legally 21+ on the current date.
- Choosing operationally safe decisions (`accept`, `refuse`, `escalate`).

## Why this is realistic

The simulator uses blended signal checks instead of one-factor validation:

1. **Document checks** (expiration, tampering, security features, layout consistency).
2. **Age checks** (exact 21+ calculation including leap-year DOB behavior).
3. **Behavioral consistency checks** (non-leading questions and response consistency).

This reflects real front-line workflows used in responsible alcohol retailing.

## Run locally

Because this is a static app, run any local web server from this directory. Example:

```bash
python3 -m http.server 8000
```

Open: <http://localhost:8000>

## Training guidance built in

- Outcome engine refuses under-21 or expired IDs.
- Outcome engine escalates when authenticity/photo/verbal checks are suspicious.
- Feedback explains what clues were decisive after each attempt.

## Important

This tool is educational and should be paired with:

- Your state/local alcohol laws,
- company policy,
- and approved ID reference guides/scanners.
