---
"openapi-sampler": patch
---

Fixed the sample of a `oneOf` or `anyOf` whose first variant is `null`. It is now `null` instead of an empty object.
