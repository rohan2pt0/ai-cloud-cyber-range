"""How the AI provider keys stand at this start (doc 105 gap G9; threat model `provider-keys`). `./securax up` opens the sealed
keys (governance/keystore.py) and tells the gateway the result in PROVIDER_KEYS_STATE, never a key. Locked: model calls fail
closed with one plain-words error. Plain (keys still in .env during the move): calls work, with a visible warning."""
import os

STATES = ("sealed", "plain", "locked", "none")
LOCKED_MESSAGE = ("The AI provider keys are locked: their key file is missing or does not match, so no model is called. "
                  "Plug in the stick that holds the key file (or fix SECURAX_KEYSTORE_KEYFILE), then run ./securax up. "
                  "To see why: ./securax keys status")
PLAIN_WARNING = "Provider keys are still in plain text in .env; seal them with: ./securax keys seal"


def state() -> str:
    s = os.getenv("PROVIDER_KEYS_STATE", "").strip().lower()
    return s if s in STATES else "none"
