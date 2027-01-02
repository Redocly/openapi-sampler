'use strict';

import JsonPointer from 'json-pointer';
import { inferType } from './infer';

export const SKIP_SYMBOL = Symbol('skip');

function pad(number) {
  if (number < 10) {
    return '0' + number;
  }
  return number;
}

export function toRFCDateTime(date, omitTime, omitDate, milliseconds) {
  var res = omitDate ? '' : (date.getUTCFullYear() +
    '-' + pad(date.getUTCMonth() + 1) +
    '-' + pad(date.getUTCDate()));
  if (!omitTime) {
    res += 'T' + pad(date.getUTCHours()) +
      ':' + pad(date.getUTCMinutes()) +
      ':' + pad(date.getUTCSeconds()) +
      (milliseconds ? '.' + (date.getUTCMilliseconds() / 1000).toFixed(3).slice(2, 5) : '') +
      'Z';
  }
  return res;
};

export function ensureMinLength(sample, min) {
  if (min > sample.length) {
    return sample.repeat(Math.trunc(min / sample.length) + 1).substring(0, min);
  }
  return sample;
}

export function mergeDeep(...objects) {
  const isObject = obj => obj && typeof obj === 'object';

  return objects.reduce((prev, obj) => {
    Object.keys(obj || {}).forEach(key => {
      const pVal = prev[key];
      const oVal = obj[key];

      // A later allOf sample must not restore a property that was skipped.
      if (pVal === SKIP_SYMBOL) {
        return;
      }

      if (isObject(pVal) && isObject(oVal)) {
        prev[key] = mergeDeep(pVal, oVal);
      } else {
        prev[key] = oVal;
      }
    });

    return prev;
  }, Array.isArray(objects[objects.length - 1]) ? [] : {});
}

// deterministic UUID sampler

export function uuid(str) {
  var hash = hashCode(str);
  var random = jsf32(hash, hash, hash, hash);
  var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    var r = (random() * 16) % 16 | 0;
    return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
  return uuid;
}

export function getResultForCircular(type) {
  return {
    value: type === 'object' ?
      {}
      : type === 'array' ? [] : undefined
  };
}

export function popSchemaStack(seenSchemasStack, context) {
  if (context) seenSchemasStack.pop();
}

const STRUCTURAL_KEYWORDS = [
  '$ref', '$dynamicRef', 'properties', 'patternProperties', 'additionalProperties',
  'items', 'prefixItems', 'allOf', 'oneOf', 'anyOf',
];

function hasOwnValue(schema) {
  return schema.example !== undefined || schema.const !== undefined || schema.default !== undefined
    || !!schema.examples?.length || !!schema.enum?.length;
}

function isAnnotationOnly(schema) {
  return !!schema && typeof schema === 'object' && !hasOwnValue(schema)
    && !STRUCTURAL_KEYWORDS.some(keyword => schema[keyword] !== undefined);
}

const ANNOTATION_KEYWORDS = ['description', 'title', 'nullable', 'deprecated', 'readOnly', 'writeOnly', 'externalDocs', 'xml'];

// A schema with only annotations and at most a type, like `{ description: "..." }`
export function isAnnotation(schema) {
  return Object.keys(schema).every(key => key === 'type' || ANNOTATION_KEYWORDS.includes(key) || key.startsWith('x-')
    || schema[key] === undefined);
}

export function typeOfValue(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return Number.isInteger(value) ? 'integer' : typeof value;
}

// Whether the type of the schema allows a value of valueType
export function isOfType(valueType, schema) {
  const types = [schema.type, schema.nullable && 'null'].flat();
  return types.includes(valueType) || (valueType === 'integer' && types.includes('number'));
}

function isSingleRefAllOf(allOf) {
  if (!Array.isArray(allOf)) return false;
  const refs = allOf.filter(child => child?.$ref);
  return refs.length === 1 && allOf.every(child => child?.$ref || isAnnotationOnly(child));
}

export function isAnnotatedRef(schema) {
  return !!schema && isSingleRefAllOf(schema.allOf) && schema.xml === undefined
    && isAnnotationOnly({ ...schema, allOf: undefined });
}

// traverse() samples a schema as an array when its first type, or the type inferred from its keywords, is array
export function isSampledAsArray(schema) {
  return !!schema && typeof schema === 'object' && inferType(schema) === 'array';
}

// `type: "array"`, which makes `none` the default nodeType; a list of types is sampled as its first
export function isArraySchema(schema) {
  const type = schema?.type;
  return (Array.isArray(type) ? type[0] : type) === 'array';
}

// Copies only the objects it removes something from, so examples from the spec are never written to
export function stripSkipped(value) {
  if (!value || typeof value !== 'object') {
    return value;
  }
  let result = value;
  for (const [key, child] of Object.entries(value)) {
    const stripped = child === SKIP_SYMBOL ? child : stripSkipped(child);
    if (stripped === child && child !== SKIP_SYMBOL) {
      continue;
    }
    if (result === value) {
      result = Array.isArray(value) ? [...value] : { ...value };
    }
    if (child === SKIP_SYMBOL) {
      delete result[key];
    } else {
      result[key] = stripped;
    }
  }
  return result;
}

function shouldIgnoreRefSiblings(spec) {
  return String(spec.openapi ?? '').startsWith('3.0') || spec.swagger !== undefined;
}

export function mergeSchemas(...schemas) {
  const merged = mergeDeep(...schemas);
  // mergeDeep merges arrays by index, which would drop required names of the earlier schemas
  const required = schemas.map(schema => schema.required).filter(Array.isArray);
  if (required.length > 1) {
    merged.required = [...new Set(required.flat())];
  }
  return merged;
}

function refPointer($ref) {
  const pointer = decodeURIComponent($ref);
  return pointer.startsWith('#') ? pointer.substring(1) : pointer;
}

// The schema a $ref points to, with the keywords next to the $ref merged in
// (except in OpenAPI 3.0 and Swagger 2.0, where they are ignored)
export function resolveRef(schema, spec) {
  if (!spec) {
    throw new Error('Your schema contains $ref. You must provide full specification in the third parameter.');
  }
  const pointer = refPointer(schema.$ref);
  const siblings = Object.fromEntries(
    Object.entries(schema).filter(([key, value]) => key !== '$ref' && value !== undefined),
  );
  const referenced = Object.keys(siblings).length && !shouldIgnoreRefSiblings(spec)
    ? mergeSchemas(JsonPointer.get(spec, pointer), siblings)
    : JsonPointer.get(spec, pointer);
  return { pointer, referenced };
}

let valuesByRef = new WeakMap();
let keysBySchema = new WeakMap();
let namingItemsByItems = new WeakMap();

export function clearLookupTables() {
  valuesByRef = new WeakMap();
  keysBySchema = new WeakMap();
  namingItemsByItems = new WeakMap();
}

// A table that is built once for a sample() call, because every oneOf and anyOf sample reads it. The first entry of a key wins.
function lookupTable(tables, owner, entries) {
  let table = tables.get(owner);
  if (!table) {
    table = new Map();
    for (const [key, value] of entries()) {
      if (!table.has(key)) {
        table.set(key, value);
      }
    }
    tables.set(owner, table);
  }
  return table;
}

function mappingRef(target) {
  const ref = String(target);
  return ref.startsWith('#') ? ref : `#/components/schemas/${ref}`;
}

// The discriminator value that selects the variant: the key of its mapping entry, else the name of its schema.
// A variant that is not a $ref (a dereferenced document) is found in the spec by identity.
function discriminatorValueOf(discriminator, variant, spec) {
  const mapping = discriminator.mapping && typeof discriminator.mapping === 'object' ? discriminator.mapping : undefined;
  if (variant.$ref) {
    const values = mapping && lookupTable(valuesByRef, mapping, () => Object.entries(mapping).map(([value, target]) => [mappingRef(target), value]));
    return values?.get(variant.$ref) ?? variant.$ref.split('/').pop();
  }
  if (!spec) {
    return undefined;
  }
  const values = mapping && lookupTable(keysBySchema, mapping, () => Object.entries(mapping)
    .map(([value, target]) => [refPointer(mappingRef(target)), value])
    .filter(([pointer]) => JsonPointer.has(spec, pointer))
    .map(([pointer, value]) => [JsonPointer.get(spec, pointer), value]));
  const schemas = spec.components?.schemas;
  return values?.get(variant) ?? (schemas && typeof schemas === 'object'
    ? lookupTable(keysBySchema, schemas, () => Object.entries(schemas).map(([name, schema]) => [schema, name])).get(variant)
    : undefined);
}

// False when the schema gives the property a value of its own (const, example, default), or an enum without `value`
function leavesPropertyFree(schema, propertyName, value, spec, seen = []) {
  if (!schema || typeof schema !== 'object' || seen.includes(schema.$ref || schema)) {
    return true;
  }
  seen.push(schema.$ref || schema);
  if (schema.$ref) {
    return leavesPropertyFree(resolveRef(schema, spec).referenced, propertyName, value, spec, seen);
  }
  if (schema.example !== undefined) {
    return false;
  }
  const declared = schema.properties?.[propertyName];
  const property = declared?.$ref ? resolveRef(declared, spec).referenced : declared;
  if (property && (property.enum ? !property.enum.includes(value) : hasOwnValue(property))) {
    return false;
  }
  return (schema.allOf || []).every(child => leavesPropertyFree(child, propertyName, value, spec, seen));
}

// The sample of a oneOf or anyOf variant, with the discriminator property set to the value that selects the variant.
// The value that the variant itself gives to the property is kept.
export function applyDiscriminator(result, discriminator, variant, spec) {
  const propertyName = discriminator?.propertyName;
  if (!propertyName || result.value?.[propertyName] === undefined || !variant || typeof variant !== 'object') {
    return result;
  }
  const value = discriminatorValueOf(discriminator, variant, spec);
  if (value === undefined || !leavesPropertyFree(variant, propertyName, value, spec)) {
    return result;
  }
  return { ...result, value: { ...result.value, [propertyName]: value } };
}

// The xml of a $ref, named after the referenced component when it has no xml.name.
// traverse() never resolves a $ref under a value it takes as is (example, default, const, enum or examples),
// so here the $ref may be missing or external: then there is no xml to use.
export function refXml(schema, spec) {
  if (!spec || !JsonPointer.has(spec, refPointer(schema.$ref))) {
    return null;
  }
  const { pointer, referenced } = resolveRef(schema, spec);
  return { ...referenced?.xml, name: referenced?.xml?.name || pointer.split('/').pop() };
}

export function isComposedAllOf(schema) {
  return !!schema?.allOf && !isAnnotatedRef(schema);
}

// A composed allOf without a name of its own is named after its first $ref
export function firstRefXml(allOf, spec) {
  const ref = allOf.find(child => child?.$ref);
  const xml = ref && refXml(ref, spec);
  return xml ? { xml } : null;
}

export function prefixed(name, prefix) {
  return prefix ? `${prefix}:${name}` : name;
}

export function withNamespace(value, prefix, namespace) {
  if (!namespace) {
    return value;
  }
  const attribute = `$xmlns${prefix ? ':' + prefix : ''}`;
  if (value !== null && typeof value === 'object') {
    return Object.assign(Array.isArray(value) ? [...value] : { ...value }, { [attribute]: namespace });
  }
  return { [attribute]: namespace, '#text': value };
}

// The xml of the component that the schema stands for when traverse() names a sampled value: its $ref, the first
// oneOf or anyOf variant, or the $ref of an allOf that only annotates it
function componentXml(schema, spec, seen = new Set()) {
  if (!schema || typeof schema !== 'object' || seen.has(schema)) {
    return null;
  }
  seen.add(schema);
  if (schema.$ref) {
    return refXml(schema, spec);
  }
  const variants = schema.oneOf?.length ? schema.oneOf : schema.anyOf;
  if (variants?.length) {
    return componentXml(variants[0], spec, seen);
  }
  return isAnnotatedRef(schema) ? firstRefXml(schema.allOf, spec)?.xml ?? null : null;
}

// Names the items of a literal array as sampled items are named, else by fallbackName.
// An unwrapped array has no element, so the items of an unwrapped array item take its place.
export function nameLiteralItems(values, schema, spec, fallbackName) {
  const items = namingItems(schema?.items, spec);
  const item = getXMLAttributes({ xml: componentXml(items, spec) || items?.xml });
  return {
    name: item.name ? prefixed(item.name, item.prefix) : fallbackName,
    values: values.flat(Infinity).map(value => withNamespace(value, item.prefix, item.namespace)),
  };
}

export function getXMLAttributes(schema) {
  return {
    name: schema?.xml?.name || '',
    prefix: schema?.xml?.prefix || '',
    namespace: schema?.xml?.namespace || null,
    attribute: schema?.xml?.attribute ?? false,
    wrapped: schema?.xml?.wrapped ?? false,
  };
}

function resolveNodeType(schema, resultType) {
  const xml = schema?.xml;

  if (xml?.nodeType) {
    return xml.nodeType;
  }

  if (xml?.attribute === true) {
    return 'attribute';
  }

  if (xml?.wrapped === true && isArraySchema(schema)) {
    return 'element';
  }

  if (schema?.$ref || schema?.$dynamicRef || isArraySchema(schema)) {
    return 'none';
  }

  if ((schema?.allOf || schema?.oneOf || schema?.anyOf) && hasOwnValue(schema)) {
    // traverse() takes this value before the subschemas, so no $ref in them names it
    return 'element';
  }

  if (isComposedAllOf(schema)) {
    return resultType === 'array' ? 'none' : 'element';
  }

  const variants = schema?.oneOf || schema?.anyOf;
  if (Array.isArray(variants) && variants.length) {
    // The first variant is the one that gets sampled, so it decides the node type
    return resolveNodeType(variants[0], resultType) === 'element' ? 'element' : 'none';
  }

  if (schema?.oneOf || schema?.anyOf || schema?.allOf) {
    return 'none';
  }

  return 'element';
}

export function applyXMLAttributes(result, schema = {}, context = {}, spec) {
  const { value: oldValue } = result;
  const { propertyName: oldPropertyName } = context;
  // An unnamed composed allOf item, with no property to name it, is named like a root one
  const xmlSource = !schema.xml?.name && !oldPropertyName && isComposedAllOf(schema)
    ? firstRefXml(schema.allOf, spec) || schema
    : schema;
  const { name, prefix, namespace } = getXMLAttributes(xmlSource);
  const effectiveNodeType = resolveNodeType(schema, result.type);

  let propertyName = name || oldPropertyName ? prefixed(name || oldPropertyName, prefix) : null;
  // Sampled arrays are objects by now (unless empty), so an array here is an example, default, etc.
  const isLiteralArray = Array.isArray(oldValue) && (isSampledAsArray(schema) || result.type === 'array');
  // An array property whose value is null or a scalar (e.g. `default: null`) has no items: it stays one element
  const isItemlessArray = isArraySchema(schema) && !!oldPropertyName && (oldValue === null || typeof oldValue !== 'object');

  let value = typeof oldValue === 'object'
    ? Array.isArray(oldValue)
      ? [...oldValue]
      : { ...oldValue }
    : oldValue;

  switch (effectiveNodeType) {
    case 'attribute':
      if (propertyName) {
        propertyName = `$${propertyName}`;
      }
      break;

    case 'text':
      propertyName = '#text';
      break;

    case 'cdata':
      propertyName = '#cdata';
      break;

    case 'none':
      if (isLiteralArray) {
        // An unwrapped array's own xml.name is ignored, so unnamed items are named after the property
        ({ name: propertyName, values: value } = nameLiteralItems(value, schema, spec, oldPropertyName || propertyName));
      } else if (!isItemlessArray) {
        propertyName = null;
      }
      break;

    default:
      if (isLiteralArray) {
        const items = nameLiteralItems(value, schema, spec, propertyName);
        value = { [items.name]: items.values };
      }
      break;
  }

  if (effectiveNodeType !== 'text' && effectiveNodeType !== 'cdata' && effectiveNodeType !== 'none') {
    value = withNamespace(value, prefix, namespace);
  }

  return {
    propertyName,
    value,
  };
}

// An example, default, const or enum value with each array in it, at any depth, wrapped and its items named
// as in a sampled value, after any schema that describes the array. `name` names the element that holds the value.
export function wrapLiteralArrays(value, schema, spec, name) {
  // A node holds the schemas that describe one place in the value
  const nodeFor = schemas => {
    const described = withSubschemas(schemas, spec);
    return { schemas: described, arraySchema: firstArraySchema(described, spec), children: new Map() };
  };

  // A property or item finds its node once, so the items of an array share it
  const childNode = (node, path, subschemasOf) => {
    let child = node.children.get(path);
    if (!child) {
      child = nodeFor(node.schemas.flatMap(subschemasOf));
      node.children.set(path, child);
    }
    return child;
  };

  const wrapContent = (value, node, name) => {
    if (!node.schemas.length || !value || typeof value !== 'object') {
      return value;
    }
    if (Array.isArray(value)) {
      const { name: itemName } = nameLiteralItems([], node.arraySchema, spec, name);
      return value.map((item, index) => {
        const isPrefixItem = node.schemas.some(schema => prefixItemAt(schema, index) !== undefined);
        const itemNode = childNode(node, isPrefixItem ? `prefixItems/${index}` : 'items', schema => prefixItemAt(schema, index) ?? schema.items);
        return toElement(item, itemNode, itemName).value;
      });
    }
    const elements = new Map();
    for (const [key, item] of Object.entries(value)) {
      const { propertyName, value: content } = toElement(item, childNode(node, `properties/${key}`, schema => propertySchemas(schema, key)), key);
      // Two keys can give one element name, e.g. two unwrapped arrays of one component: keep the items of both
      elements.set(propertyName, elements.has(propertyName) ? [elements.get(propertyName), content].flat() : content);
    }
    return Object.fromEntries(elements);
  };

  // The value as an element named `name`, in the wrapper its array schema gives it
  const toElement = (value, node, name) => {
    const content = wrapContent(value, node, name);
    if (!Array.isArray(value) || !node.arraySchema) {
      return { propertyName: name, value: content };
    }
    return applyXMLAttributes({ value: content, type: 'array' }, node.arraySchema, { propertyName: name }, spec);
  };

  return wrapContent(value, nodeFor([schema]), name || getXMLAttributes(schema).name || 'root');
}

// The items schema that names the items of an array, past its unwrapped array items. Found once for a sample()
// call, because each value of the array asks.
function namingItems(items, spec) {
  if (!items || typeof items !== 'object') {
    return items;
  }
  if (!namingItemsByItems.has(items)) {
    let naming = items;
    for (const seen = new Set(); !seen.has(naming);) {
      seen.add(naming);
      const array = firstArraySchema(withSubschemas([naming], spec), spec);
      if (!array || resolveNodeType(array, 'array') !== 'none') {
        break;
      }
      naming = array.items;
    }
    namingItemsByItems.set(items, naming);
  }
  return namingItemsByItems.get(items);
}

// The schemas and each subschema they reach through $ref, allOf, oneOf and anyOf
function withSubschemas(schemas, spec) {
  const found = new Set();
  const refs = new Set();
  const visit = schema => {
    if (!schema || typeof schema !== 'object' || found.has(schema)) {
      return;
    }
    found.add(schema);
    if (schema.$ref) {
      const pointer = refPointer(schema.$ref);
      if (spec && !refs.has(pointer) && JsonPointer.has(spec, pointer)) {
        refs.add(pointer);
        visit(resolveRef(schema, spec).referenced);
      }
      return;
    }
    [schema.allOf, schema.oneOf, schema.anyOf].flat().forEach(visit);
  };
  schemas.forEach(visit);
  return [...found];
}

// The first schema that describes a value as an array, as the sampler takes the first oneOf or anyOf variant.
// An array that an allOf references gets the xml next to the allOf.
function firstArraySchema(schemas, spec) {
  for (const schema of schemas) {
    if (isArraySchema(schema)) {
      return schema;
    }
    const array = schema.allOf && withSubschemas(schema.allOf, spec).find(isArraySchema);
    if (array) {
      return { ...array, xml: { ...array.xml, ...schema.xml } };
    }
  }
  return undefined;
}

// The subschemas of an object schema for one property key
function propertySchemas(schema, key) {
  const declared = schema.properties && Object.prototype.hasOwnProperty.call(schema.properties, key)
    ? [schema.properties[key]]
    : [];
  const matched = [
    ...declared,
    ...Object.entries(schema.patternProperties || {})
      .filter(([pattern]) => {
        try {
          return new RegExp(pattern).test(key);
        } catch {
          return false;
        }
      })
      .map(([, subschema]) => subschema),
  ];
  return matched.length ? matched : [schema.additionalProperties];
}

function prefixItemAt(schema, index) {
  return Array.isArray(schema.prefixItems) ? schema.prefixItems[index] : undefined;
}

function hashCode(str) {
  var hash = 0;
  if (str.length == 0) return hash;
  for (var i = 0; i < str.length; i++) {
    var char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash;
}

function jsf32(a, b, c, d) {
  return function () {
    a |= 0; b |= 0; c |= 0; d |= 0;
    var t = a - (b << 27 | b >>> 5) | 0;
    a = b ^ (c << 17 | c >>> 15);
    b = c + d | 0;
    c = d + t | 0;
    d = a + t | 0;
    return (d >>> 0) / 4294967296;
  }
}
