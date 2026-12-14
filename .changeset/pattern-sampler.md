---
"openapi-sampler": patch
---

Fixed `enablePatterns` samples that did not match the pattern when it had groups, alternatives, or escapes such as `\d`. A pattern that cannot be sampled now gets the default string.
