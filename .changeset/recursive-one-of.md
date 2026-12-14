---
"openapi-sampler": patch
---

Fixed very large samples for a schema without `$ref` that contains itself through `oneOf` or `anyOf`.
