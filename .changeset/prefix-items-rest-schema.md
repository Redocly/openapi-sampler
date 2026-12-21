---
"openapi-sampler": patch
---

Fixed array samples ignoring `items` after `prefixItems` (and `additionalItems` after tuple `items`): extra positions were `null` instead of following the schema.
