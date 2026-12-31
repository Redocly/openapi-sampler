---
"openapi-sampler": patch
---

Fixed the sample of a property being replaced by `null` when a later `allOf` schema, or a `oneOf` or `anyOf` variant, only describes that property.
