---
"openapi-sampler": patch
---

Fixed the sample of a number with an `exclusiveMinimum` and no `minimum`, which could be above `maximum` or `exclusiveMaximum`.
