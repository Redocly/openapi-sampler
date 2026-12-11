---
"openapi-sampler": patch
---

Fixed the names of sampled `additionalProperties`. They now come from `propertyNames` when it has an `enum`, a `const`, a `format`, or a `pattern` with `enablePatterns`.
