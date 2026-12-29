---
"openapi-sampler": patch
---

Fixed the sample of an `allOf` keeping only the last schema when its schemas take their values from `examples`, `default`, `const` or `enum`.
