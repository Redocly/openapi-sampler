import { sampleObject } from '../../src/samplers/object.js';

describe('sampleObject', () => {
  let res;

  it('should return empty object by default', () => {
    res = sampleObject({});
    expect(res).toEqual({});
  });

  it('should instantiate all properties', () => {
    res = sampleObject({properties: {
      a: {type: 'string'},
      b: {type: 'integer'}
    }});
    expect(res).toEqual({
      a: 'string',
      b: 0
    });
  });

  it('should skip readonly properties if skipReadOnly=true', () => {
    res = sampleObject({properties: {
      a: {type: 'string'},
      b: {type: 'integer', readOnly: true}
    }}, {skipReadOnly: true});
    expect(res).toEqual({
      a: 'string'
    });
  });

  it('should skip readonly properties in nested objects if skipReadOnly=true', () => {
    res = sampleObject({properties: {
      a: {type: 'string'},
      b: {type: 'object', properties: {
        b1: { type: 'number', readOnly: true },
        b2: { type: 'number'}
      }}
    }}, {skipReadOnly: true});
    expect(res).toEqual({
      a: 'string',
      b: {
        b2: 0
      }
    });
  });

  it('should skip readonly properties in oneOfs if skipReadOnly=true', () => {
    res = sampleObject(
      {
        properties: {
          a: { type: 'string' },
          b: {
            type: 'object',
            oneOf: [
              {
                type: 'object',
                properties: {
                  c: {
                    type: 'string',
                  },
                },
              },
              {
                type: 'object',
                properties: {
                  d: {
                    type: 'string',
                  },
                },
              },
            ],
            readOnly: true,
          },
        },
      },
      { skipReadOnly: true }
    );
    expect(res).toEqual({
      a: 'string',
    });
  });

  it('should skip writeonly properties if writeonly=true', () => {
    res = sampleObject({properties: {
      a: {type: 'string'},
      b: {type: 'integer', writeOnly: true}
    }}, {skipWriteOnly: true});
    expect(res).toEqual({
      a: 'string'
    });
  });

  it('should skip writeonly properties in nested objects if writeonly=true', () => {
    res = sampleObject({properties: {
      a: {type: 'string'},
      b: {type: 'object', properties: {
        b1: { type: 'number', writeOnly: true },
        b2: { type: 'number'}
      }}
    }}, {skipWriteOnly: true});
    expect(res).toEqual({
      a: 'string',
      b: {
        b2: 0
      }
    });
  });

  it('should skip writeonly properties in oneOfs if skipReadOnly=true', () => {
    res = sampleObject(
      {
        properties: {
          a: { type: 'string' },
          b: {
            type: 'object',
            oneOf: [
              {
                type: 'object',
                properties: {
                  c: {
                    type: 'string',
                  },
                },
              },
              {
                type: 'object',
                properties: {
                  d: {
                    type: 'string',
                  },
                },
              },
            ],
            writeOnly: true,
          },
        },
      },
      { skipWriteOnly: true }
    );
    expect(res).toEqual({
      a: 'string',
    });
  });

  it('should should instantiate 2 additionalProperties', () => {
    res = sampleObject({additionalProperties: {type: 'string'}});
    expect(res).toEqual({
      property1: 'string',
      property2: 'string'
    });
  });

  it('should use custom property name when x-additionalPropertiesName is defined', () => {
    res = sampleObject({additionalProperties: {type: 'string', 'x-additionalPropertiesName': 'attribute-name'}});
    expect(res).toEqual({
      'attribute-name1': 'string',
      'attribute-name2': 'string'
    });
  });

  it('should take the names of additionalProperties from the propertyNames enum', () => {
    res = sampleObject({
      propertyNames: {enum: ['Critical', 'High', 'Low']},
      additionalProperties: {type: 'integer'}
    });
    expect(res).toEqual({Critical: 0, High: 0});
  });

  it.each([
    ['a declared property', {}, {Critical: 'string', High: 0, Low: 0}],
    ['a declared property that is skipped', {skipNonRequired: true}, {High: 0, Low: 0}],
  ])('should not take the name of %s from propertyNames', (_title, options, expected) => {
    res = sampleObject({
      properties: {Critical: {type: 'string'}},
      propertyNames: {enum: ['Critical', 'High', 'Low']},
      additionalProperties: {type: 'integer'}
    }, options);
    expect(res).toEqual(expected);
  });

  it('should not take the name of a declared property from the propertyNames const', () => {
    res = sampleObject({
      properties: {total: {type: 'string'}},
      propertyNames: {const: 'total'},
      additionalProperties: {type: 'integer'}
    });
    expect(res).toEqual({total: 'string'});
  });

  it('should resolve a $ref in propertyNames', () => {
    const spec = {components: {schemas: {Severity: {type: 'string', enum: ['Critical']}}}};
    res = sampleObject({
      propertyNames: {$ref: '#/components/schemas/Severity'},
      additionalProperties: {type: 'integer'}
    }, {}, spec);
    expect(res).toEqual({Critical: 0});
  });

  it.each([
    ['const', {const: 'total'}, {}, 'total'],
    ['format', {format: 'date'}, {}, '2019-08-24'],
    ['pattern when patterns are enabled', {pattern: '^[A-Z]{3}$'}, {enablePatterns: true}, 'AAA'],
  ])('should sample one name from the propertyNames %s', (_keyword, propertyNames, options, name) => {
    res = sampleObject({propertyNames, additionalProperties: {type: 'integer'}}, options);
    expect(res).toEqual({[name]: 0});
  });

  it.each([
    ['only limits the length', {minLength: 1}, {}],
    ['has a pattern and patterns are not enabled', {pattern: '^[A-Z]{3}$'}, {}],
  ])('should keep the default names when propertyNames %s', (_title, propertyNames, options) => {
    res = sampleObject({propertyNames, additionalProperties: {type: 'integer'}}, options);
    expect(res).toEqual({property1: 0, property2: 0});
  });

  it('should skip non-required properties if skipNonRequired=true', () => {
    res = sampleObject({
      properties: {
        a: {type: 'string'},
        b: {type: 'integer'}
      },
      required: ['a']
    }, {skipNonRequired: true});
    expect(res).toEqual({
      a: 'string'
    });
  });

  it('should pass propertyName context to samplers', () => {
    res = sampleObject({
      properties: {
        fooId: {type: 'string', format: 'uuid'},
        barId: {type: 'string', format: 'uuid'},
      }
    });
    expect(res).toEqual({
      fooId: 'fb4274c7-4fcd-4035-8958-a680548957ff',
      barId: '3c966637-4898-4972-9a9d-baefa6cd6c89'
    });
  });

  it('respects maxProperties by including no more than 2 properties in the sampled object', () => {
    // Define a schema with four properties and a maxProperties limit of two
    const schema = {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
        age: { type: 'integer', minimum: 0 },
        phone: { type: 'string' }
      },
      required: ['name', 'email'], // 'name' and 'email' are required
      maxProperties: 2
    };

    const result = sampleObject(schema);

    expect(Object.keys(result).length).toBeLessThanOrEqual(2);

    // Assert that if 'name' and 'email' are required, they are included
    expect(result).toHaveProperty('name');
    expect(result).toHaveProperty('email');
  });
});
