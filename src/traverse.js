import { _samplers } from './openapi-sampler';
import { allOfSample } from './allOf';
import { inferType } from './infer';
import { applyDiscriminator, applyXMLAttributes, clearLookupTables, getResultForCircular, mergeDeep, mergeSchemas, popSchemaStack, resolveRef, wrapLiteralArrays } from './utils';

let $refCache = {};
// for circular JS references we use additional array and not object as we need to compare entire schemas and not strings
let seenSchemasStack = [];
let nodesLeft = Infinity;

export function clearCache(maxNodes = Infinity) {
  $refCache = {};
  seenSchemasStack = [];
  nodesLeft = maxNodes;
  clearLookupTables();
}

export function isSampleCutOff() {
  return nodesLeft < 0;
}

// In an XML sample, an example, default, const or enum value gets its arrays wrapped as a sampled value does
function wrapArraysForXml(value, schema, options, spec, context) {
  return options.format === 'xml' && value !== null && typeof value === 'object'
    ? wrapLiteralArrays(value, schema, spec, context ? context.propertyName : options.xmlRootName)
    : value;
}

function inferExample(schema, options, spec, context) {
  let example;
  if (schema.const !== undefined) {
    example = schema.const;
  } else if (schema.examples !== undefined && schema.examples.length) {
    example = schema.examples[0];
  } else if (schema.enum !== undefined && schema.enum.length) {
    example = schema.enum[0];
  } else if (schema.default !== undefined) {
    example = schema.default;
  }
  return wrapArraysForXml(example, schema, options, spec, context);
}

function tryInferExample(schema, options, spec, context) {
  const example = inferExample(schema, options, spec, context);
  // case when we don't infer example from schema but take from `const`, `examples`, `default` or `enum` keywords
  if (example !== undefined) {
    return {
      value: example,
      readOnly: schema.readOnly,
      writeOnly: schema.writeOnly,
      type: null,
    };
  }
  return;
}

export function traverse(schema, options, spec, context) {
  if (--nodesLeft < 0) return getResultForCircular(inferType(schema));

  // checking circular JS references by checking context
  // because context is passed only when traversing through nested objects happens
  if (context) {
    if (seenSchemasStack.includes(schema)) return getResultForCircular(inferType(schema));
    seenSchemasStack.push(schema);
  }


  if (context && context.depth > options.maxSampleDepth) {
    popSchemaStack(seenSchemasStack, context);
    return getResultForCircular(inferType(schema));
  }

  if (schema.$ref) {
    const { pointer: ref, referenced } = resolveRef(schema, spec);
    let result;

    if ($refCache[ref] !== true) {
      $refCache[ref] = true;
      const refName = ref.split('/').pop();
      // The element of a root $ref is named after it, so an example in it names its arrays after it too
      const refOptions = context || options.format !== 'xml' ? options : { ...options, xmlRootName: referenced.xml?.name || refName };
      const traverseResult = traverse(referenced, refOptions, spec, context);
      // In a composed allOf, a $ref's properties merge into one element; a $ref typed as an array keeps its own nodes
      if (options.format === 'xml' && !(context?.flattenXmlRef && traverseResult.type !== 'array')) {
        const xmlContext = { ...context, propertyName: context?.propertyName || refName };
        const { propertyName, value } = applyXMLAttributes(traverseResult, referenced, xmlContext, spec);
        result = { ...traverseResult, value: { [propertyName || 'root']: value } };
      } else {
        result = traverseResult;
      }

      $refCache[ref] = false;
    } else {
      const referencedType = inferType(referenced);
      result = getResultForCircular(referencedType);
    }
    popSchemaStack(seenSchemasStack, context);
    return result;
  }

  if (schema.example !== undefined) {
    popSchemaStack(seenSchemasStack, context);
    return {
      value: wrapArraysForXml(schema.example, schema, options, spec, context),
      readOnly: schema.readOnly,
      writeOnly: schema.writeOnly,
      type: schema.type,
    };
  }

  if (schema.allOf !== undefined) {
    popSchemaStack(seenSchemasStack, context);
    return tryInferExample(schema, options, spec, context) || allOfSample(
      { ...schema, allOf: undefined },
      schema.allOf,
      options,
      spec,
      context,
    );
  }

  if (schema.oneOf && schema.oneOf.length) {
    if (schema.anyOf) {
      if (!options.quiet) console.warn('oneOf and anyOf are not supported on the same level. Skipping anyOf');
    }
    return traverseOneOrAnyOf(schema, schema.oneOf[0], schema.oneOf.slice(1));
  }

  if (schema.anyOf && schema.anyOf.length) {
    return traverseOneOrAnyOf(schema, schema.anyOf[0]);
  }

  if (schema.if && schema.then) {
    popSchemaStack(seenSchemasStack, context);
    const { if: ifSchema, then, ...rest } = schema;
    return traverse(mergeSchemas(rest, ifSchema, then), options, spec, context);
  }

  let example = inferExample(schema, options, spec, context);
  let type = null;
  if (example === undefined) {
    example = null;
    type = schema.type;
    if (Array.isArray(type) && schema.type.length > 0) {
      type = schema.type[0];
    }
    if (!type) {
      type = inferType(schema);
    }
    let sampler = _samplers[type];
    if (sampler) {
      example = sampler(schema, options, spec, context);
    }
  }

  popSchemaStack(seenSchemasStack, context);
  return {
    value: example,
    readOnly: schema.readOnly,
    writeOnly: schema.writeOnly,
    type: type
  };

  function traverseOneOrAnyOf(schema, variant, otherVariants = []) {
    let result = tryInferExample(schema, options, spec, context);
    if (result === undefined) {
      // Make sure to pass down readOnly and writeOnly annotations from the parent
      const selectedSubSchema = Object.assign({
        readOnly: schema.readOnly,
        writeOnly: schema.writeOnly
      }, variant);

      const resolveVariant = sub => {
        if (!sub || !sub.$ref) return sub;
        try {
          return resolveRef(sub, spec).referenced;
        } catch {
          return sub;
        }
      };

      const resolvedVariant = resolveVariant(variant);
      const parentRequired = Array.isArray(schema.required) ? schema.required : [];
      const variantRequired = Array.isArray(resolvedVariant?.required) ? resolvedVariant.required : [];

      const localSchema = { ...schema, oneOf: undefined, anyOf: undefined };
      if (variantRequired.length) {
        localSchema.required = [...new Set([...parentRequired, ...variantRequired])];
      }

      if (otherVariants.length && localSchema.properties && typeof localSchema.properties === 'object') {
        const keepKeys = new Set([
          ...(localSchema.required || []),
          ...Object.keys(resolvedVariant?.properties || {}),
        ]);
        const excludedKeys = new Set();
        for (const other of otherVariants) {
          const resolvedOther = resolveVariant(other);
          if (!Array.isArray(resolvedOther?.required) || !resolvedOther.required.length) continue;
          for (const key of resolvedOther.required) {
            if (!keepKeys.has(key)) {
              excludedKeys.add(key);
            }
          }
        }
        if (excludedKeys.size) {
          const filteredProperties = {};
          for (const key of Object.keys(localSchema.properties)) {
            if (!excludedKeys.has(key)) {
              filteredProperties[key] = localSchema.properties[key];
            }
          }
          localSchema.properties = filteredProperties;
        }
      }

      const localExample = traverse(localSchema, options, spec, context);
      let subSchemaExample;
      if (seenSchemasStack.includes(variant)) {
        subSchemaExample = getResultForCircular(inferType(variant));
      } else {
        // The variant is sampled as a copy, which the cycle check of traverse cannot recognise
        seenSchemasStack.push(variant);
        subSchemaExample = traverse(selectedSubSchema, options, spec, context);
        seenSchemasStack.pop();
      }
      const isMergeable = typeof localExample.value === 'object' && typeof subSchemaExample.value === 'object';

      result = applyDiscriminator(
        isMergeable ? { ...subSchemaExample, value: mergeDeep(localExample.value, subSchemaExample.value) } : subSchemaExample,
        schema.discriminator,
        variant,
        spec,
      );
      // OpenAPI 3.0 ignores siblings of $ref, so a $ref variant doesn't get the annotations passed down above
      result = {
        ...result,
        readOnly: result.readOnly ?? schema.readOnly,
        writeOnly: result.writeOnly ?? schema.writeOnly,
      };
    }
    // The schema stays on the stack until here, so a variant that leads back to the schema is sampled as circular
    popSchemaStack(seenSchemasStack, context);
    return result;
  }
}
