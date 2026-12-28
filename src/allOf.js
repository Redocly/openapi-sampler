import { traverse } from './traverse';
import { addsNothingToSample, isAnnotatedRef, mergeDeep, SKIP_SYMBOL, stripSkipped } from './utils';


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
    // Such a child is sampled as a bare type, which must not replace the value sampled so far
    const lastValue = subSamples.length > 0 ? subSamples[subSamples.length - 1] : res.value;
    const keepsValue = lastValue != null && addsNothingToSample(subSchema)
      && (res.type ? type === res.type : typeof value === typeof lastValue);
    if (res.type && type && type !== res.type) {
      console.warn('allOf: schemas with different types can\'t be merged');
      res.type = type;
    }
    res.type = res.type || type;
    res.readOnly = res.readOnly || readOnly;
    res.writeOnly = res.writeOnly || writeOnly;
    if (value != null && !keepsValue) subSamples.push(value);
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
