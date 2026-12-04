# Third-pass source records (#63)

Why this file exists: the third-pass adjudication verdicts live in Google Drive files, and the SHA-256 values recorded for them in issue #215 no longer match the bytes Drive serves. The likely explanation is a serialization difference: the Drive download path injects a top-level `retrieved_at` field and may re-serialize the JSON, so a hash of the served bytes would not reproduce the hash of the file as originally uploaded. Serialization alone cannot be proven to account for the mismatch; what establishes that the served content is the right content is the structural cross-validation recorded below (wave 1, PR #262), which checks counts, set membership, and pair identity rather than bytes. This record pins fresh hashes computed from the served bytes on 2026-12-04, in two forms, so later waves can verify what they download without depending on the stale #215 values.

## The files

| File (as served) | Drive file id | Schema in file | Bytes served |
| --- | --- | --- | --- |
| master-adjudication-716.json | `1fih8oEpROywCdaTwoQSHYjbuKVFnbqf_` | independent-source-identity-review-master-v1 | 57,820 |
| reviewed-source-identity-exceptions (390 blocked) | `1LUtp9BnaBcSPo83_jyjnfgkn8rOV8j8J` | reviewed-source-identity-exceptions-v1 | 115,504 |
| reviewed-source-identity-pairs (326 approved) | `1MFqOfey9jDfIpjOBxFqp_XltzEmI2Bgp` | reviewed-source-identity-pairs-v1 | 113,219 |

## Hashes (SHA-256, computed 2026-12-04)

Two forms per file:

- **Raw served bytes**: the hash of the file exactly as downloaded.
- **Canonical**: the hash of the parsed JSON with the injected top-level `retrieved_at` key removed, re-serialized with object keys sorted at every depth, no insignificant whitespace, UTF-8 encoding. Anyone re-downloading the files can reproduce the canonical hash even if the serving layer changes its own serialization again, as long as the content is unchanged.

| File | Raw served bytes | Canonical | Recorded in #215 (stale) |
| --- | --- | --- | --- |
| master-adjudication-716.json | `bd6be5fd01a9c1da3f7959be8fefe543aab4f70eefdd1ebf0de46d1530bfb652` | `7b595c904eab2e39270f71689c946abf1f0fdb37d3bb607e235dc59277e07783` | `1647608d12f8142d0f516e772b526e7cd75c509eeaf65cd0e5c603300d4ffbbb` |
| 390 blocked | `cb6b592690c02db6c5dad2c1d9428465a1c46d3c328efe89c2f608b35ac1d917` | `1fb72d76ec5bc6bedaaf5073d4ef1a77e16e5fdf8509abed2cafd8cf60f454eb` | `accd5cadb2db82ec7771e0093dcf3b2fe99f3155ca277ca0cd07199f9a410537` |
| 326 approved | `e0c0d9c7fe80ad29be8d2300fdf8bbd17b597e602feb2489c6fd9860561b36a1` | `b1967b0559c8e6c09b24c060d03816c3372db6487201cd1b1332cd990fd40d02` | `71d3c557f47a4f521ce070898aab0b0aa1c0fae4e76ba740985ac89ed4a2a434` |

## Cross-validation (wave 1, 2026-12-03)

The served content was verified structurally, independent of hashes:

- The master file holds 716 unique targets; its verdict counts are exactly 326 APPROVED, 185 HELD, 21 REJECTED, 184 UNRESOLVED.
- The approved file's (targetId, fdcId) pair set is identical, 326 of 326, to the cross-validated local copy the H lanes were built from.
- The blocked file's 390 items split exactly 185 HELD, 21 REJECTED, 184 UNRESOLVED, with zero overlap against the approved set, and blocked plus approved together cover the 716.

## The unresolved set

The 184 UNRESOLVED target ids are committed alongside this record in [third-pass-unresolved-ids.json](third-pass-unresolved-ids.json), in manifest order. Together with the A-lane unresolved 30 (from the A1, A2, and A3 import reports) and the Q-018 unresolved 45 (from `docs/nutrition/adjudications/q018-gemini-200-verdicts.json`), they formed the starting unresolved pool of 259 items that the #63 waves draw from, in manifest order, 25 at a time. Wave 1 published 4 of them, so 255 remained unresolved when wave 2 began.
