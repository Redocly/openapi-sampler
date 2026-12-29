import { traverse } from './traverse';
import { isAnnotatedRef, mergeDeep, SKIP_SYMBOL, stripSkipped } from './utils';


export function allOfSample(into, children, options, spec, context) {
  let res = traverse(into, options, spec);
  const subSamples = [];

  const flattenXmlRefs = options.format === 'xml' && !isAnnotatedRef({ ...into, allOf: children });

  for (let subSchema of children) {
    const childSchema = subSchema.$ref ? { ...subSchema } : { type: res.type, ...subSchema };
    const { type, readOnly, writeOnly, value } = traverse(childSchema, options, spec, {
      ...context,
      isAllOfChild: true,
      ...(flattenXmlRefs && { flattenXmlRef: true }),
    });
    if (res.type && type && type !== res.type) {
      console.warn('allOf: schemas with different types can\'t be merged');
      res.type = type;
    }
    res.type = res.type || type;
    res.readOnly = res.readOnly || readOnly;
    res.writeOnly = res.writeOnly || writeOnly;
    if (value != null) subSamples.push(value);
  }

  // Values taken from `examples`, `default`, `const` or `enum` come without a type
  const samples = [res.value, ...subSamples].filter(sample => sample != null);
  if (!res.type && samples.length > 1 && samples.every(isPlainObject)) {
    res.type = 'object';
  }

  if (res.type === 'object') {
    res.value = mergeDeep(res.value || {}, ...subSamples.filter(sample => typeof sample === 'object'));
    for (const key in res.value) {
      if (res.value[key] === SKIP_SYMBOL) {
        delete res.value[key];
      }
    }
    if (options.format === 'xml') {
      // An XML $ref wrapper nests the skipped properties one level down
      res.value = stripSkipped(res.value);
    }
    return res;
  } else {
    if (res.type === 'array') {
      // TODO: implement arrays
      if (!options.quiet) console.warn('OpenAPI Sampler: found allOf with "array" type. Result may be incorrect');
    }
    const lastSample = subSamples[subSamples.length - 1];
    res.value = lastSample != null ? lastSample : res.value;
    return res;
  }
}

function isPlainObject(value) {
  return typeof value === 'object' && !Array.isArray(value);
}
