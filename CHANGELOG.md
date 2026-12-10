# openapi-sampler

## 1.7.12

### Patch Changes

- 1d41383: Fixed security vulnerability `GHSA-7cfw-w2rf-f3jc` by updating `fast-xml-parser` to 5.12.1.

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
