---
"openapi-sampler": patch
---

Fixed the sample of a `oneOf` or `anyOf` whose first variant is `null`. It is now `null` instead of an empty object. A first variant with no type at all, for example one with only a `description`, is now also sampled as `null`.
