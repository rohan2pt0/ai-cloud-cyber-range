# Gap assessment — CERT-In advisory CIAD-2026-0063: cryptography in the era of AI and quantum computing

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Complete; every reference resolves (fitness `regulatory-maps`). Open gaps are listed inside, with dates in doc 40. [What the lights mean](../../index.md#the-status-lights)
<!-- status:end -->

> How this estate stands against CERT-In's advisory on quantum-safe cryptography: its eight measures, its seven measures for website operators, and its priorities and algorithms. Paraphrased; the advisory is the authority.

Source: [CERT-In advisory CIAD-2026-0063: cryptography in the era of AI and quantum computing](https://www.cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES02&VLCODE=CIAD-2026-0063) — 4 December 2026, severity Critical; read 2026-12-31. An advisory gives advice and names phases without dates; the dates in our plan are our own. Status is our own judgement, not CERT-In's.

Applicability scope: all layers / categories (use `--category` to narrow).

**Software-scope coverage: 73.7%** of 19 requirements software can address (✅ 11 supported · 🟡 6 partial · ⬜ 2 gap), plus **1 obligations that belong to the regulated entity** (🏛, never counted as covered by software) and 1 not applicable (➖).

> This is **not** a compliance certification and a tool cannot make an entity "100% compliant"; it shows what the estate demonstrably does, what it does not, and what only the entity can do.

## Backlog — what to build or fix, highest priority first

- ⬜ **P2** (medium) Trust anchors: own authority, code signing and key stores (ML-DSA-87, LMS or XMSS) — The own authority and release signatures are classical. A signature cannot be forged after the fact, so these follow confidentiality. **Next:** Try an ML-DSA-87 authority beside the present one on a test machine; follow Sigstore for releases.
- 🟡 **3** (medium) Judge exposure to harvest now, decrypt later — Every row says whether recorded traffic or files would matter later, and sensitive classes stay on local models. Data is not yet labelled by how long it must stay secret. **Next:** Add a secrecy lifetime to the data classes, so the ranking uses years and not only yes or no.
- 🟡 **5** (medium) Be able to change algorithms easily — Key exchange, certificate curve and ciphers are one line each and reach every machine by an update. Sign-in tokens accept RS256 and HS256 only. **Next:** Let the token verifier take new algorithms by configuration, ML-DSA included when the libraries carry it.
- 🟡 **8** (medium) Watch and reassess regularly — The Command Center re-reads the key exchange and the backups on every refresh. **Next:** Tell the owner once when a row gets worse, and put a half-yearly review in the calendar.
- 🟡 **P3** (medium) Service to service: ML-KEM-1024 where both ends allow it — Internal connections use the hybrid group with ML-KEM-768 and never leave the machine. **Next:** Put SecP384r1MLKEM1024 first on the internal connections, where both ends are ours, and prove it in the tls_internal journey.
- ⬜ **g** (low) Follow Merkle Tree Certificates; plan quantum-safe authentication — No public authority issues them yet, so there is nothing to switch on. **Next:** Adopt them when the certificate authority and the web server support them; review by 30 June 2027.
- 🟡 **6** (low) Ask vendors about quantum readiness and buy accordingly — `./securax crypto` checks the router's own library and this machine's Tailscale version. What each cloud provider plans for signatures is not recorded. **Next:** Record each provider's plan at the yearly vendor review.
- 🟡 **HASH** (low) SHA-384 or SHA-512 — Certificates are signed with SHA-384. Access keys are stored as SHA-256 fingerprints, which stay strong because the keys are long and random. **Next:** Move stored fingerprints to SHA-384 with the next change of their format.

## Every requirement

| | Ref | Requirement | Applies | Evidence / note |
|---|---|---|---|---|
| ✅ | 1 | Keep an inventory of cryptography: algorithms, certificates, keys and protocols | all | `cmd:crypto`, `test:governance/tests/test_crypto.py`, `test:governance/tests/test_cert_in_pqc.py` — `./securax crypto` reads the real certificates, web server settings, backups, SSH and the public address, and `--cbom` writes it as a CycloneDX bill of materials. |
| ✅ | 2 | Find and rank what a quantum computer would break (RSA, Diffie-Hellman, elliptic curves) | all | `cmd:crypto`, `test:governance/tests/test_crypto.py` — The inventory marks each row and ranks secrets that can be recorded today first. |
| 🟡 | 3 | Judge exposure to harvest now, decrypt later | all | `cmd:crypto`, `journey:gateway_residency` — Every row says whether recorded traffic or files would matter later, and sensitive classes stay on local models. Data is not yet labelled by how long it must stay secret. |
| ✅ | 4 | A migration plan with dates, by criticality and sensitivity | all | `test:governance/tests/test_cert_in_pqc.py`, `file:docs/securax/40-ENCRYPTION-IN-TRANSIT.md` — Doc 40, section Quantum-safe plan: four phases with dates, each open step in the queue with a due date. |
| 🟡 | 5 | Be able to change algorithms easily | all | `file:governance/tls.py`, `test:governance/tests/test_tls.py` — Key exchange, certificate curve and ciphers are one line each and reach every machine by an update. Sign-in tokens accept RS256 and HS256 only. |
| 🟡 | 6 | Ask vendors about quantum readiness and buy accordingly | all | `cmd:crypto` — `./securax crypto` checks the router's own library and this machine's Tailscale version. What each cloud provider plans for signatures is not recorded. |
| ✅ | 7 | Test interoperability, speed and security before a wide rollout | all | `journey:tls_edge`, `test:governance/tests/test_front_door_certificate.py`, `file:sandbox/door_rehearsal.py` — The tls_edge journey negotiates the hybrid exchange and proves that an older client still connects. The front door's certificate is rehearsed against a test authority before it goes live. |
| 🟡 | 8 | Watch and reassess regularly | all | `cmd:crypto`, `file:governance/cockpit.py` — The Command Center re-reads the key exchange and the backups on every refresh. |
| ✅ | a | Check public certificate chains for ECDSA P-256 keys | all | `cmd:crypto`, `test:governance/tests/test_cert_in_pqc.py` — `./securax crypto` reads the live chain of the own front door and names any P-256 key in it. |
| ✅ | b | Certificate authorities on ECDSA P-384 or higher | all | `file:governance/tls.py`, `test:governance/tests/test_tls.py` — The estate's own authority has been P-384 with SHA-384 since 4 December 2026; `tls status` warns about an older one. |
| ✅ | c | Website and server keys on ECDSA P-384 or higher | all | `file:local/compose/door-edge/40-own-certificate.sh`, `test:governance/tests/test_cert_in_pqc.py` — The front door asks for a P-384 certificate, and the estate's own certificates are P-384. |
| ✅ | d | TLS 1.3 with the hybrid group X25519MLKEM768 | all | `journey:tls_edge`, `test:governance/tests/test_cert_in_pqc.py` — The front door speaks TLS 1.3 only, hybrid first. The home web server offers the same first and still accepts TLS 1.2 for older devices at home. |
| ✅ | e | P-384 key exchange where hybrid is not possible | all | `test:governance/tests/test_cert_in_pqc.py` — P-384 comes straight after the hybrid group. |
| ✅ | f | Certificates that renew by themselves (ACME) | all | `test:governance/tests/test_front_door_certificate.py` — The front door gets and renews its own certificate over its one port. |
| ⬜ | g | Follow Merkle Tree Certificates; plan quantum-safe authentication | all | No public authority issues them yet, so there is nothing to switch on. |
| ⬜ | P2 | Trust anchors: own authority, code signing and key stores (ML-DSA-87, LMS or XMSS) | all | The own authority and release signatures are classical. A signature cannot be forged after the fact, so these follow confidentiality. |
| 🟡 | P3 | Service to service: ML-KEM-1024 where both ends allow it | all | `journey:tls_internal` — Internal connections use the hybrid group with ML-KEM-768 and never leave the machine. |
| ✅ | SYM | AES-256 for backups, archives and key wrapping | all | `test:governance/tests/test_cert_in_pqc.py`, `journey:backup_encrypted` — Backups are AES-256 with a key file kept off the machine; the front door offers only 256-bit ciphers. |
| 🟡 | HASH | SHA-384 or SHA-512 | all | `test:governance/tests/test_tls.py` — Certificates are signed with SHA-384. Access keys are stored as SHA-256 fingerprints, which stay strong because the keys are long and random. |
| 🏛 | DISK | Full-disk encryption with AES-256 | all | The disk of the machine belongs to whoever runs it: BitLocker on Windows, LUKS on Linux. |
| ➖ | OT | Priority 4: legacy and operational technology | all | The estate has none. |

## Integrity
- ✅ every evidence reference resolves and every 'supported' item is proven by a journey or test.

_Status is our own assessment of a lab estate, against the regulator's text as read on the date above. Challenge it._

