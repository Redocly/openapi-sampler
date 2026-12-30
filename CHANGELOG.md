# openapi-sampler

## 1.8.2

### Patch Changes

- c252e57: Fixed the sample of a number with an `exclusiveMinimum` and no `minimum`, which could be above `maximum` or `exclusiveMaximum`.

## 1.8.1

### Patch Changes

- 6f61cbf: Fixed samples of schemas with `if`/`then`, where the `required` list of `if` or `then` overwrote required properties of the schema.
- 733a896: Fixed the sample of an `integer` with a fractional `minimum` or `maximum`, which was not an integer.
- 7393ad4: Fixed array samples where items after a tuple were `null` instead of following the array's item schema.
- ca3f8fa: Fixed `readOnly` and `writeOnly` next to `oneOf` or `anyOf` being ignored in OpenAPI 3.0 when the sampled variant is a `$ref`.
- 526b085: Respect `maxProperties` when sampling objects with `additionalProperties` and no declared `properties`.
- 3983106: Respect `maxItems` when sampling arrays whose `prefixItems` specify more positions than the limit allows.
- 733a896: Fixed the sample of a string with `maxLength: 0`, which was `"string"` instead of an empty string.

## 1.8.0

### Minor Changes

- a566c9d: Added the `maxSampleNodes` option to limit the size of a sample.

### Patch Changes

- 2a9708f: Fixed XML samples of `example`, `default`, `const`, and `enum` values: nested arrays now get their wrapper element and item names, as sampled arrays do.

## 1.7.12

### Patch Changes

- 1d41383: Fixed security vulnerability `GHSA-7cfw-w2rf-f3jc` by updating `fast-xml-parser` to 5.12.1.
- 558f12b: Fixed the `discriminator` property of a `oneOf` or `anyOf` sample. It now gets the `mapping` key of the sampled schema, or the schema name when there is no mapping, instead of a plain string sample.
- 558f12b: Fixed the sample of a `format: byte` string, which was not valid base64.
- 558f12b: Fixed `enablePatterns` samples that did not match the pattern when it had groups, alternatives, or escapes such as `\d`. A pattern that cannot be sampled now gets the default string.
- 558f12b: Fixed the names of sampled `additionalProperties`. They now come from `propertyNames` when it has an `enum`, a `const`, a `format`, or a `pattern` with `enablePatterns`.
- 558f12b: Fixed very large samples for a schema without `$ref` that contains itself through `oneOf` or `anyOf`.

## 1.7.11

### Patch Changes

- 7a05dad: Fixed skipped `readOnly` and `writeOnly` properties reappearing when a later `allOf` member supplies a value.

## 1.7.10

### Patch Changes

- dc4e5c0: Fixed XML samples (`format: 'xml'`) that were not well-formed, threw, or dropped data. The root schema's `xml.name` now names the document element, `example` and `default` arrays name their items like sampled arrays, and an `allOf` or `oneOf` property renders as one element.

## 1.7.9

### Patch Changes

- 801792b: Fixed a regression from 1.7.8 where a recursive `$ref` inside `allOf` was sampled as `null` instead of an empty object.

## 1.7.8

### Patch Changes

- 35ee280: Fixed a regression from 1.7.7: a `$ref` inside `allOf` was sampled as `null`, and `skipReadOnly`/`skipWriteOnly` ignored a `$ref` inside `oneOf` or `anyOf`.

## 1.7.7

### Patch Changes

- e96c77e: Fixed an issue where keywords next to `$ref` (such as `example`, `examples`, `minimum`) were ignored. They are now applied unless the document is Swagger 2.0 or OpenAPI 3.0.

## 1.7.6

### Patch Changes

- f320fef: Fixed security vulnerability `CVE-2025-14505` by replacing the `browserify` build with `rollup`.

## 1.7.5

### Patch Changes

- e21f4b3: Fixed generated samples that violated the schema when a numeric boundary was `0`.

## 1.7.4

### Patch Changes

- bb5c8c5: Fixed security vulnerability `CWE-1321` by updating `picomatch` to version `2.3.2`.

## 1.7.3

### Patch Changes

- d9ef5ee: Fixed security vulnerability `CVE-2026-4800` by updating `lodash` to version `4.18.0` or higher.

## 1.7.2

### Patch Changes

- 67b6b82: Updated `fast-xml-parser` to v5.5.1.

## 1.7.1

### Patch Changes

- c40f071: Updated `fast-xml-parser` to v5.3.8.
- aeb9ef5: Added changeset flow for streamlined versioning and releases.
