export function sampleNumber(schema) {
  const res = sampleNumberValue(schema);
  const type = Array.isArray(schema.type) ? schema.type[0] : schema.type;
  return type === 'integer' ? toInteger(res, schema) : res;
}

function sampleNumberValue(schema) {
  let res = 0;
  if (schema.type === 'number' && (schema.format === 'float' || schema.format === 'double')) {
    res = 0.1;
  }
  if (typeof schema.exclusiveMinimum === 'boolean' || typeof schema.exclusiveMaximum === 'boolean') { //legacy support for jsonschema draft 4 of exclusiveMaximum/exclusiveMinimum as booleans
    if (Number.isFinite(schema.maximum) && Number.isFinite(schema.minimum)) {
      res = schema.exclusiveMinimum ? Math.floor(schema.minimum) + 1 : schema.minimum;
      if ((schema.exclusiveMaximum && res >= schema.maximum) ||
        ((!schema.exclusiveMaximum && res > schema.maximum))) {
        res = (schema.maximum + schema.minimum) / 2;
      }
      return res;
    }
    if (Number.isFinite(schema.minimum)) {
      if (schema.exclusiveMinimum) {
        return Math.floor(schema.minimum) + 1;
      } else {
        return schema.minimum;
      }
    }
    if (Number.isFinite(schema.maximum)) {
      if (schema.exclusiveMaximum) {
        return (schema.maximum > 0) ? 0 : Math.floor(schema.maximum) - 1;
      } else {
        return (schema.maximum > 0) ? 0 : schema.maximum;
      }
    }
  } else {
    if (Number.isFinite(schema.minimum)) {
      return schema.minimum;
    }
    if (Number.isFinite(schema.exclusiveMinimum)) {
      res = Math.floor(schema.exclusiveMinimum) + 1;

      if (res === schema.exclusiveMaximum) {
        res = (res + Math.floor(schema.exclusiveMaximum) - 1) / 2;
      }
      const maximum = Math.min(...[schema.maximum, schema.exclusiveMaximum].filter(Number.isFinite));
      if (maximum !== Infinity && (res <= schema.exclusiveMinimum || exceedsMaximum(res, schema))) {
        const middle = schema.exclusiveMinimum / 2 + maximum / 2;
        // The middle of two adjacent floats rounds to one of them
        res = middle > schema.exclusiveMinimum ? middle : maximum;
      }
    } else if (Number.isFinite(schema.exclusiveMaximum)) {
      res = Math.floor(schema.exclusiveMaximum) - 1;
    } else if (Number.isFinite(schema.maximum)) {
      res = schema.maximum;
    }
  }

  return res;
}

function toInteger(value, schema) {
  if (!Number.isFinite(value) || Number.isInteger(value)) {
    return value;
  }
  const up = Math.ceil(value);
  return (exceedsMaximum(up, schema) ? Math.floor(value) : up) || 0;
}

function exceedsMaximum(value, schema) {
  if (Number.isFinite(schema.exclusiveMaximum) && value >= schema.exclusiveMaximum) {
    return true;
  }
  if (Number.isFinite(schema.maximum)) {
    return schema.exclusiveMaximum === true ? value >= schema.maximum : value > schema.maximum;
  }
  return false;
}
