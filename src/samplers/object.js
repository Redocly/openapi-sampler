import { traverse } from '../traverse';
import { applyXMLAttributes, resolveRef } from '../utils';
import { SKIP_SYMBOL } from '../utils';

export function sampleObject(schema, options = {}, spec, context) {
  let res = {};
  const depth = (context && context.depth || 1);

  if (schema && typeof schema.properties === 'object') {

    // Prepare for skipNonRequired option
    const requiredProperties = Array.isArray(schema.required) ? schema.required : [];
    const requiredPropertiesMap = {};

    for (const requiredProperty of requiredProperties) {
      requiredPropertiesMap[requiredProperty] = true;
    }

    Object.keys(schema.properties).forEach(propertyName => {
      // skip before traverse that could be costly
      if (options.skipNonRequired && !requiredPropertiesMap.hasOwnProperty(propertyName)) {
        return;
      }

      const sample = traverse(schema.properties[propertyName], options, spec, { propertyName, depth: depth + 1 });
      if (options.skipReadOnly && sample.readOnly) {
        if (context?.isAllOfChild) {
          res[propertyName] = SKIP_SYMBOL;
        }
        return;
      }

      if (options.skipWriteOnly && sample.writeOnly) {
        if (context?.isAllOfChild) {
          res[propertyName] = SKIP_SYMBOL;
        }
        return;
      }

      if (options?.format === 'xml') {
        const { propertyName: newPropertyName, value } = applyXMLAttributes(sample, schema.properties[propertyName], { propertyName }, spec);
        if (newPropertyName) {
          res[newPropertyName] = value;
        } else if (value !== null && typeof value === 'object') {
          res = { ...res, ...value };
        }
      } else {
        res[propertyName] = sample.value;
      }
    });
  }

  if (schema && typeof schema.additionalProperties === 'object') {
    const propertyName = schema.additionalProperties['x-additionalPropertiesName'] || 'property';

    const nameSchema = schema.propertyNames?.$ref ? resolveRef(schema.propertyNames, spec).referenced : schema.propertyNames;
    // A name in `properties` is not an additional property
    const isAdditional = name => !schema.properties || !Object.prototype.hasOwnProperty.call(schema.properties, name);
    let names = [`${String(propertyName)}1`, `${String(propertyName)}2`].filter(isAdditional);
    if (nameSchema?.enum?.length) {
      names = nameSchema.enum.filter(isAdditional).slice(0, 2);
    } else if (nameSchema && (nameSchema.const !== undefined || nameSchema.format || (nameSchema.pattern && options.enablePatterns))) {
      const sampled = [traverse({ type: 'string', ...nameSchema }, options, spec).value].filter(isAdditional);
      // A format or a pattern gives one name, so the default names fill the rest of minProperties
      const present = Object.values(res).filter(value => value !== SKIP_SYMBOL).length + sampled.length;
      const missing = nameSchema.const !== undefined ? 0 : (schema.minProperties || 0) - present;
      names = [...sampled, ...names.slice(0, Math.max(missing, 0))];
    } else if (schema.minProperties && names.length < 2) {
      const present = Object.values(res).filter(value => value !== SKIP_SYMBOL).length;
      const needed = Math.min(2, schema.minProperties - present);
      // At most one candidate per declared property can be taken.
      const limit = Object.keys(schema.properties).length + 2;
      for (let i = 3; names.length < needed && i <= limit; i++) {
        const name = `${String(propertyName)}${i}`;
        if (isAdditional(name)) names.push(name);
      }
    }

    for (const name of names) {
      res[name] = traverse(schema.additionalProperties, options, spec, { depth: depth + 1 }).value;
    }
  }

  // Strictly enforce maxProperties constraint
  if (schema?.maxProperties !== undefined && Object.keys(res).length > schema.maxProperties) {
    const filteredResult = {};
    let propertiesAdded = 0;

    // Always include required properties first, if present
    const requiredProperties = Array.isArray(schema.required) ? schema.required : [];
    requiredProperties.forEach(propName => {
      if (res[propName] !== undefined) {
        filteredResult[propName] = res[propName];
        propertiesAdded++;
      }
    });

    // Add other properties until maxProperties is reached
    Object.keys(res).forEach(propName => {
      if (propertiesAdded < schema.maxProperties && !filteredResult.hasOwnProperty(propName)) {
        filteredResult[propName] = res[propName];
        propertiesAdded++;
      }
    });

    res = filteredResult;
  }

  return res;
}
