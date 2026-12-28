---
"openapi-sampler": patch
---

Fixed the sample of a string, number, boolean or array schema being lost when the `allOf` it is in also has a child that only annotates, such as `description` or `nullable`.
