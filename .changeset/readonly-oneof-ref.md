---
"openapi-sampler": patch
---

Fixed `readOnly` and `writeOnly` next to `oneOf` or `anyOf` being ignored in OpenAPI 3.0 when the sampled variant is a `$ref`.
