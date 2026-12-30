import { traverse } from '../traverse';
import { applyXMLAttributes, getXMLAttributes, prefixed } from '../utils';

export function sampleArray(schema, options = {}, spec, context) {
  const depth = (context && context.depth || 1);

  let arrayLength = schema.minItems || 1;
  // for the sake of simplicity, we're treating `contains` in a similar way to `items`
  const items = schema.prefixItems || schema.items || schema.contains;
  if (Array.isArray(items)) {
    arrayLength = Math.max(arrayLength, items.length);
  }
  arrayLength = Math.min(arrayLength, schema.maxItems ?? Infinity);

  // positions after the tuple follow `items` (3.1) or `additionalItems` (3.0)
  const restItems = schema.prefixItems ? schema.items : schema.additionalItems;

  let itemSchemaGetter = itemNumber => {
    if (Array.isArray(items)) {
      if (itemNumber < items.length) return items[itemNumber] || {};
      return restItems && typeof restItems === 'object' && !Array.isArray(restItems) ? restItems : {};
    }
    return items || {};
  };

  let res = [];
  if (!items) return res;

  for (let i = 0; i < arrayLength; i++) {
    let itemSchema = itemSchemaGetter(i);
    let { value: sample, isIncomplete } = traverse(itemSchema, options, spec, { depth: depth + 1 });
    if (isIncomplete && i >= (schema.minItems || 0)) break;
    if (options?.format === 'xml') {
      let { value, propertyName } = applyXMLAttributes({ value: sample }, itemSchema, context, spec);
      if (!propertyName && (value === null || typeof value !== 'object')) {
        const { name, prefix } = getXMLAttributes(schema);
        propertyName = prefixed(name || 'root', prefix);
      }
      if (propertyName) {
        if (!res?.[propertyName]) {
          res = { ...res, [propertyName]: [] };
        }
        res[propertyName].push(value);
      } else {
        res = { ...res, ...value };
      }
    } else {
      res.push(sample);
    }
  }

  if (options?.format === 'xml' && depth === 1) {
    const { value, propertyName } = applyXMLAttributes({ value: null }, schema, context, spec);
    if (propertyName) {
      if (value) {
        res = Array.isArray(res) ? { [propertyName]: { ...value, ...res.map(item => ({ ['#text']: { ...item } })) } } : { [propertyName]: { ...res, ...value } };
      } else {
        res = { [propertyName]: res };
      }
    }
  }
  return res;
}
