---
"openapi-sampler": patch
---

Fixed samples of schemas with `if`/`then`, where the `required` list of `if` or `then` overwrote required properties of the schema.
