---
"openapi-sampler": patch
---

Fixed the `discriminator` property of a `oneOf` or `anyOf` sample. It now gets the `mapping` key of the sampled schema, or the schema name when there is no mapping, instead of a plain string sample.
