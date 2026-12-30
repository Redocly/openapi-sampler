---
"openapi-sampler": patch
---

Fixed samples of recursive schemas containing an empty object where the schema has required properties. The optional property or array item is now left out.
