---
"openapi-sampler": patch
---

Fixed XML samples of an `example`, `examples`, `default`, `const`, or `enum` value. An array nested in the value now gets the wrapper element that its schema declares with `xml.wrapped: true` or `xml.nodeType: element`, and the items of each array in the value are named as sampled items are: after the component that their `$ref`, their first `oneOf` or `anyOf` variant, or their `allOf` references, else by their `xml.name`.
