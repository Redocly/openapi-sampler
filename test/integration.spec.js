import { sample } from '../src/openapi-sampler.js';

describe('Integration', () => {
  let schema;
  let result;
  let expected;

  describe('Primitives', () => {
    it('should sample string', () => {
      schema = {
        'type': 'string'
      };
      result = sample(schema);
      expected = 'string';
      expect(result).toEqual(expected);
    });

    it('should sample number', () => {
      schema = {
        'type': 'number'
      };
      result = sample(schema);
      expected = 0;
      expect(result).toEqual(expected);
    });

    it('should sample number with format float', () => {
      schema = {
        'type': 'number',
        format: 'float'
      };
      result = sample(schema);
      expected = 0.1;
      expect(result).toEqual(expected);
    });

    it('should sample number with format double', () => {
      schema = {
        'type': 'number',
        format: 'double'
      };
      result = sample(schema);
      expected = 0.1;
      expect(result).toEqual(expected);
    });

    it('should sample boolean', () => {
      schema = {
        'type': 'boolean'
      };
      result = sample(schema);
      expected = true;
      expect(result).toEqual(expected);
    });

    it('should use default property', () => {
      schema = {
        'type': 'number',
        'default': 100
      };
      result = sample(schema);
      expected = 100;
      expect(result).toEqual(expected);
    });

    it('should support type array', () => {
      schema = {
        'type': ['string', 'number']
      };
      result = sample(schema);
      expected = 'string';
      expect(result).toEqual(expected);
    });

    it('should use null for null', () => {
      schema = {
        type: 'null'
      };
      result = sample(schema);
      expected = null;
      expect(result).toEqual(expected);
    });

    it('should use null if type is not specified', () => {
      schema = {
      };
      result = sample(schema);
      expected = null;
      expect(result).toEqual(expected);
    });

    it('should use null if type array is empty', () => {
      schema = {
        type: []
      };
      result = sample(schema);
      expected = null;
      expect(result).toEqual(expected);
    });
  });

  describe('Objects', () => {
    it('should sample object without properties', () => {
      schema = {
        'type': 'object'
      };
      result = sample(schema);
      expected = {};
      expect(result).toEqual(expected);
    });

    it('should sample object with property', () => {
      schema = {
        'type': 'object',
        'properties': {
          'title': {
            'type': 'string',
          }
        }
      };
      result = sample(schema);
      expected = {
        'title': 'string'
      };
      expect(result).toEqual(expected);
    });

    it('should sample object with property with default value', () => {
      schema = {
        'type': 'object',
        'properties': {
          'title': {
            'type': 'string',
            'default': 'Example'
          }
        }
      };
      result = sample(schema);
      expected = {
        'title': 'Example'
      };
      expect(result).toEqual(expected);
    });

    it('should sample object with more than one property', () => {
      schema = {
        'type': 'object',
        'properties': {
          'title': {
            'type': 'string',
            'default': 'Example'
          },
          'amount': {
            'type': 'number',
            'default': 10
          }
        }
      };
      result = sample(schema);
      expected = {
        'title': 'Example',
        'amount': 10
      };
      expect(result).toEqual(expected);
    });

    it('should sample both properties and additionalProperties', () => {
      schema = {
        type: 'object',
        properties: {
          test: {
            type: 'string'
          }
        },
        additionalProperties: {
          type: 'number'
        }
      };
      result = sample(schema);
      expected = {
        test: 'string',
        property1: 0,
        property2: 0
      };
      expect(result).toEqual(expected);
    });
  });

  describe('Arrays', () => {
    it('should sample array', () => {
      schema = {
        'type': 'array',
        'items': {
          'type': 'number'
        }
      };
      result = sample(schema);
      expected = [0];
      expect(result).toEqual(expected);
    });

    it('should sample array with examples', () => {
      schema = {
        'type': 'array',
        'items': {
          'type': 'number'
        },
        'examples': [[1, 2, 3]]
      };
      result = sample(schema);
      expected = [1, 2, 3];
      expect(result).toEqual(expected);
    });

    it('should use default property', () => {
      schema = {
        'type': 'array',
        'items': {
          'type': 'number'
        },
        'default': [5, 6, 7]
      };
      result = sample(schema);
      expected = [5, 6, 7];
      expect(result).toEqual(expected);
    });

    it('should sample array with minItems', () => {
      schema = {
        'type': 'array',
        'items': {
          'type': 'number'
        },
        'minItems': 3
      };
      result = sample(schema);
      expected = [0, 0, 0];
      expect(result).toEqual(expected);
    });
  });

  describe('AllOf', () => {
    it('should sample schema with allOf', () => {
      schema = {
        'allOf': [
          {
            'type': 'object',
            'properties': {
              'title': {
                'type': 'string'
              }
            }
          },
          {
            'type': 'object',
            'properties': {
              'amount': {
                'type': 'number',
                'default': 1
              }
            }
          }
        ]
      };
      result = sample(schema);
      expected = {
        'title': 'string',
        'amount': 1
      };
      expect(result).toEqual(expected);
    });

    it('should not throw for schemas with allOf with different types', () => {
      schema = {
        'allOf': [
          {
            'type': 'string'
          },
          {
            'type': 'object',
            'properties': {
              'amount': {
                'type': 'number',
                'default': 1
              }
            }
          }
        ]
      };
      result = sample(schema);
      expected = {
        'amount': 1
      };
      expect(result).toEqual(expected);
    });

    it('deep array', () => {
      schema = {
        'allOf': [
          {
            'type': 'object',
            'properties': {
              'arr': {
                'type': 'array',
                'items': {
                  'type': 'object',
                }
              }
            }
          },
          {
            'type': 'object',
            'properties': {
              'arr': {
                'type': 'array',
                'items': {
                  'type': 'object',
                  'properties': {
                    'name': {
                      'type': 'string'
                    }
                  }
                }
              }
            }
          },
        ]
      };

      expected = {
        arr: [
          {
            name: 'string'
          }
        ]
      };
      const result = sample(schema);
      expect(result).toEqual(expected);
    });

    it('should not be confused by subschema without type', () => {
      schema = {
        'type': 'string',
        'allOf': [
          {
            'description': 'test'
          }
        ]
      };
      result = sample(schema);
      expected = 'string';
      expect(result).toEqual(expected);
    });

    describe('allOf with a child that only annotates', () => {
      const spec = {
        openapi: '3.0.0',
        components: {
          schemas: {
            Id: { type: 'string', format: 'uuid' },
            Name: { type: 'string', example: 'Rex' },
            Age: { type: 'integer', minimum: 5 },
            Tags: { type: 'array', items: { type: 'string', example: 'good boy' } },
            Size: { type: 'string', enum: ['big', 'small'] },
            Flag: { type: 'boolean', example: false },
            Owners: { type: 'array', example: ['Ann'] },
            Nickname: { type: 'string', nullable: true, example: null },
          },
        },
      };
      const annotations = [{ description: 'test' }, { nullable: true }, { readOnly: true }, { title: 'test', deprecated: true }, { 'x-test': 1 }];

      it.each([
        ['Id', '497f6eca-6276-4993-bfeb-53cbbbba6f08'],
        ['Name', 'Rex'],
        ['Age', 5],
        ['Tags', ['good boy']],
        ['Size', 'big'],
        ['Flag', false],
      ])('should keep the sample of a $ref to %s', (name, value) => {
        for (const annotation of annotations) {
          expect(sample({ allOf: [{ $ref: `#/components/schemas/${name}` }, annotation] }, {}, spec)).toEqual(value);
        }
      });

      it('should keep the sample of a $ref after an annotation', () => {
        expect(sample({ allOf: [{ description: 'test' }, { $ref: '#/components/schemas/Name' }] }, {}, spec)).toEqual('Rex');
      });

      it.each([
        ['Name', { type: 'string' }, 'Rex'],
        ['Size', { type: 'string' }, 'big'],
        ['Age', { type: 'number' }, 5],
        ['Owners', { type: 'array' }, ['Ann']],
        ['Nickname', { type: 'string', nullable: true }, null],
      ])('should keep the sample of a $ref to %s next to an annotation with the type %j', (name, type, value) => {
        expect(sample({ allOf: [{ $ref: `#/components/schemas/${name}` }, { ...type, description: 'test' }] }, {}, spec)).toEqual(value);
      });

      it('should keep a null example', () => {
        expect(sample({ allOf: [{ $ref: '#/components/schemas/Nickname' }, { description: 'test' }] }, {}, spec)).toEqual(null);
      });

      it('should keep the example of a schema with a list of types', () => {
        const nullableName = { type: ['string', 'null'], example: 'Rex' };
        expect(sample({ allOf: [nullableName, { description: 'test' }] })).toEqual('Rex');
        expect(sample({ allOf: [nullableName, { type: ['string', 'null'], description: 'test' }] })).toEqual('Rex');
      });

      it('should keep the sample of a nested allOf', () => {
        const nested = { allOf: [{ $ref: '#/components/schemas/Size' }, { description: 'test' }] };
        expect(sample({ allOf: [nested, { type: 'string', description: 'test' }] }, {}, spec)).toEqual('big');
      });

      it.each(['readOnly', 'writeOnly'])('should apply the %s of a child that keeps the sample', keyword => {
        const skip = { readOnly: 'skipReadOnly', writeOnly: 'skipWriteOnly' }[keyword];
        schema = {
          type: 'object',
          properties: { name: { allOf: [{ $ref: '#/components/schemas/Name' }, { [keyword]: true }] } },
        };
        expect(sample(schema, {}, spec)).toEqual({ name: 'Rex' });
        expect(sample(schema, { [skip]: true }, spec)).toEqual({});
      });

      it.each([
        ['Name', { description: 'test' }, 'Rex'],
        ['Size', { description: 'test' }, 'big'],
        ['Size', { type: 'string', description: 'test' }, 'big'],
        ['Name', { xml: { name: 'petName' } }, 'Rex'],
      ])('should keep the sample of a $ref to %s next to %j in XML', (name, annotation, value) => {
        schema = {
          type: 'object',
          properties: { pet: { allOf: [{ $ref: `#/components/schemas/${name}` }, annotation] } },
        };
        expect(sample(schema, { format: 'xml' }, spec)).toContain(`>${value}</`);
      });

      it('should keep the sample of the schema next to allOf', () => {
        schema = { type: 'integer', minimum: 5, allOf: [{ description: 'test' }] };
        expect(sample(schema)).toEqual(5);
      });

      it('should still apply contains and not', () => {
        expect(sample({ allOf: [{ type: 'array', items: { type: 'string' } }, { contains: { const: 'admin' } }] })).toEqual(['admin']);
        expect(sample({ allOf: [{ type: 'string', example: 'admin' }, { not: { enum: ['admin'] } }] })).toEqual('string');
      });

      it('should apply a bare type that rules out the sample before it', () => {
        const allOf = [{ oneOf: [{ const: 'x' }, { type: 'boolean' }] }, { type: 'boolean' }];
        expect(sample({ allOf })).toEqual(true);
        expect(sample({ type: 'boolean', allOf })).toEqual(true);
      });

      it.each([
        [{ format: 'uuid' }, '497f6eca-6276-4993-bfeb-53cbbbba6f08'],
        [{ minLength: 8 }, 'stringst'],
        [{ example: 'Rex' }, 'Rex'],
        [{ enum: ['a', 'b'] }, 'a'],
        [{ if: {}, then: { format: 'email' } }, 'user@example.com'],
      ])('should still apply %j after a bare type', (child, value) => {
        expect(sample({ allOf: [{ type: 'string' }, child] })).toEqual(value);
      });
    });

    it('should not throw for array allOf', () => {
      schema = {
        'type': 'array',
        'allOf': [
          {
            'type': 'array',
            'items': {
              'type': 'string'
            }
          }
        ]
      };
      result = sample(schema);
      expect(result).toBeInstanceOf(Array);
    });

    it('should sample schema with allOf even if some type is not specified', () => {
      schema = {
        'properties': {
          'title': {
            'type': 'string'
          }
        },
        'allOf': [
          {
            'type': 'object',
            'properties': {
              'amount': {
                'type': 'number',
                'default': 1
              }
            }
          }
        ]
      };
      result = sample(schema);
      expected = {
        'title': 'string',
        'amount': 1
      };
      expect(result).toEqual(expected);

      schema = {
        'type': 'object',
        'properties': {
          'title': {
            'type': 'string'
          }
        },
        'allOf': [
          {
            'properties': {
              'amount': {
                'type': 'number',
                'default': 1
              }
            }
          }
        ]
      };
      result = sample(schema);
      expected = {
        'title': 'string',
        'amount': 1
      };
      expect(result).toEqual(expected);
    });

    it('should merge deep properties', () => {
      schema = {
        'type': 'object',
        'allOf': [
          {
            'type': 'object',
            'properties': {
              'parent': {
                'type': 'object',
                'properties': {
                  'child1': {
                    'type': 'string'
                  }
                }
              }
            }
          },
          {
            'type': 'object',
            'properties': {
              'parent': {
                'type': 'object',
                'properties': {
                  'child2': {
                    'type': 'number'
                  }
                }
              }
            }
          }
        ]
      };

      expected = {
        parent: {
          child1: 'string',
          child2: 0
        }
      };

      result = sample(schema);

      expect(result).toEqual(expected);
    });


    it('should repsect readOnly from schemas in allOf', () => {
      const schema = {
        allOf: [
          {
            type: 'object',
            properties: {
              a: { type: 'string' },
              b: { type: 'integer' },
            },
          },
          {
            properties: {
              b: { readOnly: true },
            },
          }
        ],
      };
      const result = sample(schema, { skipReadOnly: true });
      expect(result).toEqual({
        a: 'string',
      });
    });

    it.each([
      ['readOnly', 'skipReadOnly', 'first'],
      ['readOnly', 'skipReadOnly', 'last'],
      ['writeOnly', 'skipWriteOnly', 'first'],
      ['writeOnly', 'skipWriteOnly', 'last'],
    ])('should respect %s with %s when its allOf schema comes %s', (annotation, option, position) => {
      const restriction = { type: 'object', properties: { b: { [annotation]: true } } };
      const base = {
        type: 'object',
        properties: {
          a: { type: 'string' },
          b: { type: 'integer', [annotation]: false },
        },
      };
      const schema = {
        allOf: position === 'first' ? [restriction, base] : [base, restriction],
      };
      const result = sample(schema, { [option]: true });
      expect(result).toEqual({
        a: 'string',
      });
    });

    it('should not count a skipped property toward minProperties', () => {
      const schema = {
        allOf: [{
          type: 'object',
          minProperties: 2,
          properties: { id: { type: 'string', readOnly: true } },
          propertyNames: { format: 'hostname' },
          additionalProperties: { type: 'integer' },
        }],
      };
      const result = sample(schema, { skipReadOnly: true });
      expect(result).toEqual({ 'example.com': 0, property1: 0 });
    });
  });

  describe('Inheritance', () => {
    it('should support basic allOf', () => {
      schema = {
        'allOf': [
          {
            'type': 'object',
            'properties': {
              'test': {
                'type': 'string'
              }
            }
          }
        ]
      };
      result = sample(schema);
      expected = {
        'test': 'string'
      };
      expect(result).toEqual(expected);
    });

    it('should merge properties in allOf', () => {
      schema = {
        'allOf': [
          {
            'type': 'object',
            'properties': {
              'test1': {
                'type': 'string'
              }
            }
          },
          {
            'type': 'object',
            'properties': {
              'test2': {
                'type': 'number'
              }
            }
          }
        ]
      };
      result = sample(schema);
      expected = {
        'test1': 'string',
        'test2': 0
      };
      expect(result).toEqual(expected);
    });
  });

  describe('Example', () => {
    it('should use example', () => {
      var obj = {
        test: 'test',
        properties: {
          test: {
            type: 'string'
          }
        }
      };
      schema = {
        type: 'object',
        example: obj
      };
      result = sample(schema);
      expected = obj;
      expect(result).toEqual(obj);
    });

    it('should use falsy example', () => {
      schema = {
        type: 'string',
        example: false
      };
      result = sample(schema);
      expected = false;
      expect(result).toEqual(expected);
    });

    it('should use enum', () => {
      schema = {
        type: 'string',
        enum: ['test1', 'test2']
      };
      result = sample(schema);
      expected = 'test1';
      expect(result).toEqual(expected);
    });
  });

  describe('Detection', () => {
    it('should detect autodetect types based on props', () => {
      schema = {
        properties: {
          a: {
            minimum: 10
          },
          b: {
            minLength: 1
          }
        }
      };
      result = sample(schema);
      expected = {
        a: 10,
        b: 'string'
      };
      expect(result).toEqual(expected);
    });
  });

  describe('Compound keywords', () => {
    it('should support basic if/then/else usage', () => {
      schema = {
        type: 'object',
        properties: { top: { type: 'number' } },
        if: { properties: { foo: { type: 'string', format: 'email' } } },
        then: { properties: { bar: { type: 'string' } } },
        else: { properties: { baz: { type: 'number' } } },
      };

      result = sample(schema);
      expected = {
        foo: 'user@example.com',
        bar: 'string',
        top: 0,
      };
      expect(result).toEqual(expected);
    })

    describe('required in if/then', () => {
      const string = { type: 'string' };
      const refund = {
        type: 'object',
        properties: { type: string, id: string, note: string },
        required: ['type', 'id'],
        if: { properties: { type: { const: 'refund' } }, required: ['type'] },
        then: { properties: { reason: string, comment: string }, required: ['reason'] },
      };

      it('should keep the required properties of the schema, if and then', () => {
        result = sample(refund, { skipNonRequired: true });
        expect(result).toEqual({ type: 'refund', id: 'string', reason: 'string' });
      });

      it('should keep the required properties of a nested if/then', () => {
        schema = {
          ...refund,
          then: {
            ...refund.then,
            if: { properties: { reason: { const: 'other' } } },
            then: { required: ['comment'] },
          },
        };
        result = sample(schema, { skipNonRequired: true });
        expect(result).toEqual({ type: 'refund', id: 'string', reason: 'other', comment: 'string' });
      });

      it('should keep the required properties of an if/then inside allOf', () => {
        schema = { allOf: [refund, { properties: { total: { type: 'number' } }, required: ['total'] }] };
        result = sample(schema, { skipNonRequired: true });
        expect(result).toEqual({ type: 'refund', id: 'string', reason: 'string', total: 0 });
      });

      it('should prefer the required properties when maxProperties is exceeded', () => {
        schema = { ...refund, properties: { note: string, type: string, id: string }, maxProperties: 3 };
        result = sample(schema);
        expect(result).toEqual({ type: 'refund', id: 'string', reason: 'string' });
      });
    });

    describe('oneOf and anyOf', () => {
      it('should support oneOf', () => {
        schema = {
          oneOf: [
            {
              type: 'string'
            },
            {
              type: 'number'
            }
          ]
        };
        result = sample(schema);
        expected = 'string';
        expect(result).toEqual(expected);
      });

      it('should support anyOf', () => {
        schema = {
          anyOf: [
            {
              type: 'string'
            },
            {
              type: 'number'
            }
          ]
        };
        result = sample(schema);
        expected = 'string';
        expect(result).toEqual(expected);
      });

      it('should prefer oneOf if anyOf and oneOf are on the same level', () => {
        schema = {
          anyOf: [
            {
              type: 'string'
            }
          ],
          oneOf: [
            {
              type: 'number'
            }
          ]
        };
        result = sample(schema);
        expected = 0;
        expect(result).toEqual(expected);
      });

      it('should work with nested circular oneOf', () => {
        result = sample({ $ref: '#/definitions/A' }, {}, {
          definitions: {
            A: {
              properties: {
                a: { type: 'string' }
              },
              oneOf: [
                { $ref: '#/definitions/A' }
              ]
            }
          }
        });
        expected = { a: 'string' }
        expect(result).toEqual(expected);
      });

      it('should work with nested circular anyOf', () => {
        result = sample({ $ref: '#/definitions/A' }, {}, {
          definitions: {
            A: {
              properties: {
                a: { type: 'string' }
              },
              anyOf: [
                { $ref: '#/definitions/A' }
              ]
            }
          }
        });
        expected = { a: 'string' }
        expect(result).toEqual(expected);
      });

      it.each(['oneOf', 'anyOf'])('should stop at a schema that contains itself through %s', (keyword) => {
        const node = { [keyword]: [] };
        node[keyword].push({ type: 'object', properties: { not: node, items: node } }, { type: 'string' });

        result = sample(node);

        expect(result).toEqual({ not: {}, items: {} });
      });

      it.each(['oneOf', 'anyOf'])('should stop at an object that contains itself through %s in several properties', (keyword) => {
        const node = { type: 'object', properties: { title: { type: 'string' } } };
        node.properties.not = { [keyword]: [node, { type: 'string' }] };
        node.properties.items = { [keyword]: [node, { type: 'string' }] };

        result = sample(node);

        expect(result).toEqual({
          title: 'string',
          not: { title: 'string', items: {} },
          items: { title: 'string', not: {} },
        });
      });
    });

    describe('inferring type from root schema', () => {
      const basicSchema = {
        oneOf: [
          {
            type: 'string'
          },
          {
            type: 'number'
          }
        ],
        anyOf: [
          {
            type: 'string'
          },
          {
            type: 'number'
          }
        ],
        allOf: [
          {
            type: 'object',
            properties: {
              title: {
                type: 'string'
              }
            }
          },
          {
            type: 'object',
            properties: {
              amount: {
                type: 'number',
                default: 1
              }
            }
          }
        ],
        if: { properties: { foo: { type: 'string', format: 'email' } } },
        then: { properties: { bar: { type: 'string' } } },
        else: { properties: { baz: { type: 'number' } } },
      };

      it('should infer example from root schema which has defined const keyword', () => {
        schema = {
          ...basicSchema,
          const: 'foobar'
        };
        result = sample(schema);
        expected = 'foobar';
        expect(result).toEqual(expected);
      });

      it('should infer example from root schema which has defined examples keyword', () => {
        schema = {
          ...basicSchema,
          examples: ['foobar']
        };
        result = sample(schema);
        expected = 'foobar';
        expect(result).toEqual(expected);
      });

      it('should infer example from root schema which has defined default keyword', () => {
        schema = {
          ...basicSchema,
          default: 'foobar'
        };
        result = sample(schema);
        expected = 'foobar';
        expect(result).toEqual(expected);
      });

      it('should infer example from root schema which has defined enum keyword', () => {
        schema = {
          ...basicSchema,
          enum: ['foobar']
        };
        result = sample(schema);
        expected = 'foobar';
        expect(result).toEqual(expected);
      });

      it('should infer example from root schema which has defined const and examples keyword (const has higher priority)', () => {
        schema = {
          ...basicSchema,
          const: 'foobar',
          examples: ['barfoo']
        };
        result = sample(schema);
        expected = 'foobar';
        expect(result).toEqual(expected);
      });

      it('should infer example from root schema which has defined examples and enum keyword (examples have higher priority)', () => {
        schema = {
          ...basicSchema,
          enum: ['barfoo'],
          examples: ['foobar']
        };
        result = sample(schema);
        expected = 'foobar';
        expect(result).toEqual(expected);
      });

      it('should infer example from root schema which has defined enum and default keyword (enum have higher priority)', () => {
        schema = {
          ...basicSchema,
          default: 'barfoo',
          enum: ['foobar']
        };
        result = sample(schema);
        expected = 'foobar';
        expect(result).toEqual(expected);
      });

    });
  });

  describe('$ref', () => {
    it('should follow $ref', () => {
      schema = {
        $ref: '#/definitions/Pet'
      };
      const spec = {
        definitions: {
          Pet: {
            type: 'object',
            properties: {
              name: {
                type: 'string'
              }
            }
          }
        }
      };
      result = sample(schema, {}, spec);
      expected = {
        name: 'string'
      };
      expect(result).toEqual(expected);
    });

    describe('keywords that are siblings of $ref', () => {
      const refSiblingsSchema = {
        type: 'object',
        properties: {
          example: { $ref: '#/components/schemas/Num', example: 10 },
          examples: { $ref: '#/components/schemas/Num', examples: [55] },
          minimum: { $ref: '#/components/schemas/Num', minimum: 51 },
          override: { $ref: '#/components/schemas/NumWithExample', example: 99 },
          plain: { $ref: '#/components/schemas/Num' },
          extended: { $ref: '#/components/schemas/Pet', properties: { age: { type: 'integer' } } },
        }
      };
      const refSiblingsSpec = (version) => ({
        ...version,
        components: {
          schemas: {
            Num: { type: 'number' },
            NumWithExample: { type: 'number', example: 7 },
            Pet: { type: 'object', properties: { name: { type: 'string' } } },
          }
        }
      });

      it('should ignore them in Swagger 2.0 and OpenAPI 3.0', () => {
        for (const spec of [refSiblingsSpec({ swagger: '2.0' }), refSiblingsSpec({ openapi: '3.0.3' })]) {
          result = sample(refSiblingsSchema, {}, spec);
          expected = {
            example: 0,
            examples: 0,
            minimum: 0,
            override: 7,
            plain: 0,
            extended: { name: 'string' },
          };
          expect(result).toEqual(expected);
        }
      });

      it('should keep required names of both the referenced schema and its siblings', () => {
        const spec = {
          openapi: '3.1.0',
          components: {
            schemas: {
              Base: {
                type: 'object',
                required: ['a', 'b'],
                properties: { a: { type: 'string' }, b: { type: 'string' }, c: { type: 'string' } },
              },
            },
          },
        };
        result = sample({ $ref: '#/components/schemas/Base', required: ['c'] }, { skipNonRequired: true }, spec);
        expect(result).toEqual({ a: 'string', b: 'string', c: 'string' });
      });

      it('should sample a circular $ref that has siblings', () => {
        const spec = {
          openapi: '3.1.0',
          components: {
            schemas: {
              Node: {
                type: 'object',
                properties: { child: { $ref: '#/components/schemas/Node', description: 'next' } },
              },
            },
          },
        };
        result = sample({ $ref: '#/components/schemas/Node' }, {}, spec);
        expect(result).toEqual({ child: {} });
      });

      it('should apply them in OpenAPI 3.1+ and when no version is given', () => {
        for (const spec of [
          refSiblingsSpec({ openapi: '3.1.0' }),
          refSiblingsSpec({ openapi: '3.2.0' }),
          refSiblingsSpec({}),
        ]) {
          result = sample(refSiblingsSchema, {}, spec);
          expected = {
            example: 10,
            examples: 55,
            minimum: 51,
            override: 99,
            plain: 0,
            extended: { name: 'string', age: 0 },
          };
          expect(result).toEqual(expected);
          expect(spec.components.schemas.Num).toEqual({ type: 'number' });
        }
      });

      it('should apply a null sibling written in the document', () => {
        result = sample({ $ref: '#/components/schemas/Num', default: null }, {}, refSiblingsSpec({ openapi: '3.1.0' }));
        expect(result).toBeNull();
      });

      it('should not apply the type that allOf passes to its items to a $ref', () => {
        for (const spec of [refSiblingsSpec({ openapi: '3.1.0' }), refSiblingsSpec({})]) {
          result = sample({ allOf: [{ $ref: '#/components/schemas/Pet' }] }, {}, spec);
          expect(result).toEqual({ name: 'string' });

          result = sample({
            allOf: [
              { $ref: '#/components/schemas/Pet' },
              { properties: { age: { type: 'integer' } } },
            ]
          }, {}, spec);
          expect(result).toEqual({ name: 'string', age: 0 });
        }
      });

      it('should sample a recursive $ref inside allOf as an empty object', () => {
        for (const version of [{ openapi: '3.0.0' }, { openapi: '3.1.0' }]) {
          const spec = {
            ...version,
            components: {
              schemas: {
                Node: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    child: { allOf: [{ $ref: '#/components/schemas/Node' }] },
                  },
                },
              },
            },
          };
          result = sample(spec.components.schemas.Node, {}, spec);
          expect(result).toEqual({ name: 'string', child: { name: 'string', child: {} } });
        }
      });

      it('should keep readOnly and writeOnly of a $ref in oneOf and anyOf', () => {
        for (const version of [{ openapi: '3.1.0' }, {}]) {
          const spec = {
            ...version,
            components: {
              schemas: {
                Id: { type: 'string', readOnly: true },
                Password: { type: 'string', writeOnly: true },
              },
            },
          };
          const schema = {
            type: 'object',
            properties: {
              id: { oneOf: [{ $ref: '#/components/schemas/Id' }] },
              password: { anyOf: [{ $ref: '#/components/schemas/Password' }] },
              name: { type: 'string' },
            },
          };

          result = sample(schema, { skipReadOnly: true }, spec);
          expect(result).toEqual({ password: 'string', name: 'string' });

          result = sample(schema, { skipWriteOnly: true }, spec);
          expect(result).toEqual({ id: 'string', name: 'string' });
        }
      });

      it('should apply readOnly and writeOnly next to a oneOf or anyOf with a $ref', () => {
        for (const version of [{ openapi: '3.0.3' }, { openapi: '3.1.0' }]) {
          for (const keyword of ['oneOf', 'anyOf']) {
            const spec = {
              ...version,
              components: {
                schemas: {
                  Kind: { type: 'string', enum: ['cat', 'dog'] },
                },
              },
            };
            const variants = [{ $ref: '#/components/schemas/Kind' }, { type: 'number' }];
            const schema = {
              type: 'object',
              properties: {
                read: { readOnly: true, [keyword]: variants },
                write: { writeOnly: true, [keyword]: variants },
                both: { [keyword]: variants },
              },
            };

            result = sample(schema, {}, spec);
            expect(result).toEqual({ read: 'cat', write: 'cat', both: 'cat' });

            result = sample(schema, { skipReadOnly: true }, spec);
            expect(result).toEqual({ write: 'cat', both: 'cat' });

            result = sample(schema, { skipWriteOnly: true }, spec);
            expect(result).toEqual({ read: 'cat', both: 'cat' });
          }
        }
      });
    });
  });

  describe('maxSampleNodes', () => {
    const chain = {
      type: 'object',
      properties: {
        a: {
          type: 'object',
          properties: {
            b: {
              type: 'object',
              properties: {
                c: { type: 'object', properties: { d: { type: 'string' } } },
              },
            },
          },
        },
      },
    };

    // Each schema has an `id` and a link to each of the other schemas
    function linkedSpec(count, link = ref => ref, extra = {}) {
      const schemas = {};
      for (let i = 0; i < count; i++) {
        const properties = { id: { type: 'string' } };
        for (let j = 0; j < count; j++) {
          if (j !== i) properties[`E${j}`] = link({ $ref: `#/components/schemas/E${j}` });
        }
        schemas[`E${i}`] = { type: 'object', properties, ...extra };
      }
      return { components: { schemas } };
    }

    function countValues(value) {
      if (value === null || typeof value !== 'object') return 1;
      return 1 + Object.values(value).reduce((sum, child) => sum + countValues(child), 0);
    }

    it('should not change a sample that fits', () => {
      result = sample(chain, { maxSampleNodes: 5 });
      expect(result).toEqual({ a: { b: { c: { d: 'string' } } } });
    });

    it('should sample to the largest depth that fits', () => {
      expect(sample(chain, { maxSampleNodes: 4 })).toEqual({ a: { b: { c: {} } } });
      expect(sample(chain, { maxSampleNodes: 3 })).toEqual({ a: { b: {} } });
    });

    it('should count from maxSampleDepth down', () => {
      result = sample(chain, { maxSampleDepth: 2, maxSampleNodes: 3 });
      expect(result).toEqual({ a: { b: {} } });
    });

    it('should stop at the limit when the smallest depth does not fit', () => {
      schema = {
        type: 'object',
        properties: { a: { type: 'string' }, b: { type: 'string' }, c: { type: 'string' } },
      };
      result = sample(schema, { maxSampleNodes: 3 });
      expect(JSON.stringify(result)).toBe('{"a":"string","b":"string"}');
    });

    it('should keep the properties of the items of a root array', () => {
      schema = {
        type: 'array',
        items: { type: 'object', properties: { a: { type: 'string' }, b: { type: 'string' } } },
      };
      result = sample(schema, { maxSampleNodes: 3 });
      expect(JSON.stringify(result)).toBe('[{"a":"string"}]');
    });

    it('should limit a sample of schemas that all refer to each other', () => {
      const spec = linkedSpec(10);
      schema = { $ref: '#/components/schemas/E0' };
      result = sample(schema, { maxSampleDepth: 8, maxSampleNodes: 1000 }, spec);
      expect(result).toEqual(sample(schema, { maxSampleDepth: 3 }, spec));
      expect(Object.keys(result)).toEqual(['id', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9']);
    });

    it('should count the schemas that the depth cuts off', () => {
      const spec = linkedSpec(60, ref => ({ type: 'array', items: ref }));
      result = sample({ $ref: '#/components/schemas/E0' }, { maxSampleDepth: 8, maxSampleNodes: 1000 }, spec);
      expect(countValues(result)).toBeLessThanOrEqual(1000);
    });

    it('should limit schemas that have allOf next to properties', () => {
      const spec = linkedSpec(8, ref => ref, { allOf: [{ type: 'object', properties: { base: { type: 'string' } } }] });
      result = sample({ $ref: '#/components/schemas/E0' }, { maxSampleDepth: 8, maxSampleNodes: 1000 }, spec);
      expect(countValues(result)).toBeLessThanOrEqual(1000);
      expect(result.id).toBe('string');
    });

    it('should use the default depth when maxSampleDepth is not a finite number', () => {
      const expected = { a: { b: { c: {} } } };
      expect(sample(chain, { maxSampleDepth: Infinity, maxSampleNodes: 4 })).toEqual(expected);
      expect(sample(chain, { maxSampleDepth: undefined, maxSampleNodes: 4 })).toEqual(expected);
    });

    it('should not limit the sample when maxSampleNodes is 0', () => {
      result = sample(chain, { maxSampleNodes: 0 });
      expect(result).toEqual({ a: { b: { c: { d: 'string' } } } });
    });

    it('should print a warning once', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      schema = { type: 'object', properties: { a: { oneOf: [{ type: 'string' }], anyOf: [{ type: 'number' }] }, b: chain } };
      sample(schema, { maxSampleNodes: 6 });
      expect(warn).toHaveBeenCalledTimes(1);
      warn.mockRestore();
    });

    it('should not limit the next sample', () => {
      sample(chain, { maxSampleNodes: 3 });
      result = sample(chain);
      expect(result).toEqual({ a: { b: { c: { d: 'string' } } } });
    });
  });

  describe('discriminator', () => {
    it('should support discriminator', () => {
      schema = {
        oneOf: [
          {
            type: 'object',
            required: ['pet_type'],
            properties: {
              pet_type: {
                type: 'string',
                enum: ['Cat']
              },
              name: {
                type: 'string'
              },
              huntingSkill: {
                type: 'string'
              }
            }
          },
          {
            type: 'object',
            required: ['pet_type'],
            properties: {
              pet_type: {
                type: 'string',
                enum: ['Dog']
              },
              name: {
                type: 'string'
              },
              packSize: {
                type: 'number'
              }
            }
          }
        ],
        discriminator: {
          propertyName: 'pet_type'
        }
      };
      result = sample(schema);
      expected = {
        pet_type: 'Cat',
        name: 'string',
        huntingSkill: 'string'
      };
      expect(result).toEqual(expected);
    });

    const petSpec = ({ mapping, catType = { type: 'string' }, cat = {} } = {}) => ({
      components: {
        schemas: {
          Pet: {
            oneOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
            discriminator: { propertyName: 'petType', ...(mapping && { mapping }) },
          },
          Cat: {
            type: 'object',
            required: ['petType'],
            properties: { petType: catType, meows: { type: 'boolean' } },
            ...cat,
          },
          Dog: {
            type: 'object',
            required: ['petType'],
            properties: { petType: { type: 'string' }, barks: { type: 'boolean' } },
          },
        },
      },
    });
    const samplePet = (spec) => sample({ $ref: '#/components/schemas/Pet' }, {}, spec);
    const mapping = { cat: '#/components/schemas/Cat', dog: '#/components/schemas/Dog' };

    it('should set the discriminator property to the mapping key of the sampled schema', () => {
      expect(samplePet(petSpec({ mapping }))).toEqual({ petType: 'cat', meows: true });
    });

    it('should read a mapping value that is a schema name', () => {
      expect(samplePet(petSpec({ mapping: { cat: 'Cat', dog: 'Dog' } }))).toEqual({ petType: 'cat', meows: true });
    });

    it('should set the discriminator property to the schema name without a mapping', () => {
      expect(samplePet(petSpec())).toEqual({ petType: 'Cat', meows: true });
    });

    it('should set the discriminator property for anyOf', () => {
      const spec = petSpec({ mapping });
      spec.components.schemas.Pet.anyOf = spec.components.schemas.Pet.oneOf;
      delete spec.components.schemas.Pet.oneOf;

      expect(samplePet(spec)).toEqual({ petType: 'cat', meows: true });
    });

    it.each([
      ['with a mapping', mapping, 'cat'],
      ['without a mapping', undefined, 'Cat'],
    ])('should set the discriminator property of a dereferenced schema %s', (_title, mapping, petType) => {
      const spec = petSpec({ mapping });
      const { Pet, Cat, Dog } = spec.components.schemas;
      Pet.oneOf = [Cat, Dog];

      expect(sample(Pet, {}, spec)).toEqual({ petType, meows: true });
    });

    it.each([
      ['a $ref', false],
      ['a dereferenced schema', true],
    ])('should take the first mapping key that points to the sampled schema for %s', (_title, dereferenced) => {
      const spec = petSpec({ mapping: { cat: '#/components/schemas/Cat', kitten: 'Cat', dog: 'Dog' } });
      const { Pet, Cat, Dog } = spec.components.schemas;
      if (dereferenced) {
        Pet.oneOf = [Cat, Dog];
      }

      expect(sample(dereferenced ? Pet : { $ref: '#/components/schemas/Pet' }, {}, spec)).toEqual({ petType: 'cat', meows: true });
    });

    it('should take the first name of a dereferenced schema that has two names', () => {
      const spec = petSpec();
      const { Pet, Cat, Dog } = spec.components.schemas;
      spec.components.schemas.Kitten = Cat;
      Pet.oneOf = [Cat, Dog];

      expect(sample(Pet, {}, spec)).toEqual({ petType: 'Cat', meows: true });
    });

    it.each([
      ['a $ref', false],
      ['a dereferenced schema', true],
    ])('should read a changed mapping in the next sample for %s', (_title, dereferenced) => {
      const spec = petSpec({ mapping: { cat: '#/components/schemas/Cat' } });
      const { Pet, Cat, Dog } = spec.components.schemas;
      if (dereferenced) {
        Pet.oneOf = [Cat, Dog];
      }
      const schema = dereferenced ? Pet : { $ref: '#/components/schemas/Pet' };
      sample(schema, {}, spec);
      delete Pet.discriminator.mapping.cat;
      Pet.discriminator.mapping.kitten = '#/components/schemas/Cat';

      expect(sample(schema, {}, spec)).toEqual({ petType: 'kitten', meows: true });
    });

    it('should take a value of the enum of the discriminator property that selects the schema', () => {
      const spec = petSpec({ mapping, catType: { type: 'string', enum: ['dog', 'cat'] } });

      expect(samplePet(spec)).toEqual({ petType: 'cat', meows: true });
    });

    it.each([
      ['an enum without the schema name', { catType: { type: 'string', enum: ['cat'] } }],
      ['a const', { catType: { const: 'cat' } }],
      ['an example', { catType: { type: 'string', example: 'cat' } }],
      ['a default', { catType: { type: 'string', default: 'cat' } }],
      ['an enum in allOf', { cat: { allOf: [{ properties: { petType: { enum: ['cat'] } } }] } }],
    ])('should keep the value of a discriminator property that has %s', (_title, options) => {
      expect(samplePet(petSpec(options))).toEqual({ petType: 'cat', meows: true });
    });

    it('should keep the example of the sampled schema as it is', () => {
      const example = { petType: 'kitten', meows: false };
      const spec = petSpec({ mapping, cat: { example } });

      expect(samplePet(spec)).toEqual({ petType: 'kitten', meows: false });
      expect(example).toEqual({ petType: 'kitten', meows: false });
    });
  });

  describe('xml', () => {
    const options = {
      format: 'xml',
    };

    it('should build XML for an array with nested array', () => {
      const schema = {
        type: 'object',
        properties: {
          name: {
            type: 'array',
            items: {
              type: 'string',
              example: ['John', 'Smith'],
            }
          }
        }
      };
      const result = sample(schema, options, {});

      expect(result.trim()).toMatchInlineSnapshot(`
"<name>
  <0>John</0>
  <1>Smith</1>
</name>"
`);
    });

    it('should build XML for an array with wrapped elements without examples', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string', xml: { name: 'book' } },
            xml: { wrapped: true, name: 'booksLibrary' },
          },
        },
      };
      const result = sample(schema, options, {});

      expect(result.trim()).toMatchInlineSnapshot(`
  "<booksLibrary>
    <book>string</book>
  </booksLibrary>"
  `);
    });

    it('should build XML for an array with unwrapped elements without examples', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string', xml: { name: 'book' } },
            xml: { wrapped: false },
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result.trim()).toMatchInlineSnapshot('"<book>string</book>"');
    });

    it('should build XML for an array with wrapped parent name and undefined item name', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string' },
            xml: { wrapped: true, name: 'booksLibrary' },
            example: ['test1', 'test2'],
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result.trim()).toMatchInlineSnapshot(`
  "<booksLibrary>
    <booksLibrary>test1</booksLibrary>
    <booksLibrary>test2</booksLibrary>
  </booksLibrary>"
  `);
    });

    it('should build XML for an array with wrapped parent and defined item name', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string', xml: { name: 'book' } },
            xml: { wrapped: true, name: 'booksLibrary' },
            example: ['test1', 'test2'],
          },
        },
      };

      const result = sample(schema, options, {});
      expect(result.trim()).toMatchInlineSnapshot(`
  "<booksLibrary>
    <book>test1</book>
    <book>test2</book>
  </booksLibrary>"
  `);
    });

    it('should build XML for an array with undefined parent and item names', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string' },
            xml: { wrapped: true },
            example: ['test1', 'test2'],
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result.trim()).toMatchInlineSnapshot(`
  "<books>
    <books>test1</books>
    <books>test2</books>
  </books>"
  `);
    });

    it('should build XML for an array with undefined parent name and defined item name', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string', xml: { name: 'book' } },
            xml: { wrapped: true },
            example: ['test1', 'test2'],
          },
        },
      };

      const result = sample(schema, options, {});
      expect(result.trim()).toMatchInlineSnapshot(`
  "<books>
    <book>test1</book>
    <book>test2</book>
  </books>"
  `);
    });

    it('should build XML for an array with defined parent and undefined item names', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string' },
            xml: { name: 'booksLibrary' }, // it is ignored because wrapped is false by default
            example: ['test1', 'test2'],
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
  "<root>
    <books>test1</books>
    <books>test2</books>
  </root>
  "
  `);
    });

    it('should build XML for an array with defined parent and item names', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string', xml: { name: 'book' } },
            xml: { name: 'booksLibrary' },
            example: ['test1', 'test2'],
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
  "<root>
    <book>test1</book>
    <book>test2</book>
  </root>
  "
  `);
    });

    it('should build XML for an array with undefined parent and defined item names without wrapper', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string', xml: { name: 'book' } },
            example: ['test1', 'test2'],
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
  "<root>
    <book>test1</book>
    <book>test2</book>
  </root>
  "
  `);
    });

    it('should build XML for an array with correct item prefix logic', () => {
      const schema = {
        type: 'object',
        properties: {
          books: {
            type: 'array',
            items: { type: 'string', xml: { prefix: 'child' } },
            xml: {
              wrapped: true,
              name: 'booksLibrary',
              prefix: 'parent',
            },
          },
        },
      };
      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
"<parent:booksLibrary>
  <child:books>string</child:books>
</parent:booksLibrary>
"
`);
    });

    it('should build XML for an nested object', () => {
      const schema = {
        type: 'object',
        properties: {
          location: {
            type: 'object',
            properties: {
              city: {
                type: 'string',
                xml: {
                  name: 'eventCity',
                  prefix: 'loc',
                },
                example: 'Atlantis',
              },
              index: {
                type: 'integer',
                xml: {
                  name: 'id',
                  prefix: 'index',
                },
                example: '123',
              },
              places: {
                type: 'array',
                items: {
                  type: 'string',
                  xml: {
                    name: 'eventPlaces',
                  },
                },
                example: ['place1', 'place2'],
              },
            },
            xml: {
              name: 'eventLocation',
              prefix: 'loc',
            },
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
  "<loc:eventLocation>
    <loc:eventCity>Atlantis</loc:eventCity>
    <index:id>123</index:id>
    <eventPlaces>place1</eventPlaces>
    <eventPlaces>place2</eventPlaces>
  </loc:eventLocation>
  "
  `);
    });

    it('should build XML for an nested object without examples', () => {
      const schema = {
        type: 'object',
        properties: {
          location: {
            type: 'object',
            properties: {
              city: {
                type: 'string',
                xml: {
                  name: 'eventCity',
                  prefix: 'loc',
                },
              },
              index: {
                type: 'integer',
                xml: {
                  name: 'id',
                  prefix: 'index',
                },
              },
              places: {
                type: 'array',
                items: {
                  type: 'string',
                  xml: {
                    name: 'eventPlaces',
                  },
                },
              },
            },
            xml: {
              name: 'eventLocation',
              prefix: 'loc',
            },
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
  "<loc:eventLocation>
    <loc:eventCity>string</loc:eventCity>
    <index:id>0</index:id>
    <eventPlaces>string</eventPlaces>
  </loc:eventLocation>
  "
  `);
    });

    it('should build XML for an nested object with namespace', () => {
      const schema = {
        type: 'object',
        properties: {
          location: {
            type: 'object',
            properties: {
              city: {
                type: 'string',
                xml: {
                  name: 'eventCity',
                  prefix: 'c',
                  namespace: 'http://example.com/city',
                },
                example: 'Atlantis',
              },
            },
            xml: {
              name: 'eventLocation',
              prefix: 'l',
              namespace: 'http://example.com/location',
            },
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
  "<l:eventLocation xmlns:l="http://example.com/location">
    <c:eventCity xmlns:c="http://example.com/city">Atlantis</c:eventCity>
  </l:eventLocation>
  "
  `);
    });

    it('should build XML for an nested object when all properties are attributes', () => {
      const schema = {
        type: 'object',
        properties: {
          location: {
            type: 'object',
            properties: {
              coordinates: {
                type: 'object',
                properties: {
                  lat: {
                    type: 'number',
                    xml: {
                      name: 'latitude',
                      prefix: 'loc',
                      attribute: true,
                    },
                    example: 12.345,
                  },
                  long: {
                    type: 'number',
                    xml: {
                      attribute: true,
                      name: 'longitude',
                      prefix: 'loc',
                    },
                    example: 67.89,
                  },
                },
                xml: {
                  name: 'geoCoordinates',
                  prefix: 'geo',
                },
              },
            },
            xml: {
              name: 'eventLocation',
              prefix: 'loc',
            },
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
  "<loc:eventLocation>
    <geo:geoCoordinates loc:latitude="12.345" loc:longitude="67.89"></geo:geoCoordinates>
  </loc:eventLocation>
  "
  `);
    });

    it('should build XML for an nested object when one of the property is attribute', () => {
      const schema = {
        type: 'object',
        properties: {
          location: {
            type: 'object',
            properties: {
              coordinates: {
                type: 'object',
                properties: {
                  lat: {
                    type: 'number',
                    xml: {
                      name: 'latitude',
                      prefix: 'loc',
                      attribute: true,
                    },
                    example: 12.345,
                  },
                  long: {
                    type: 'number',
                    xml: {
                      attribute: false,
                      name: 'longitude',
                      prefix: 'loc',
                    },
                    example: 67.89,
                  },
                },
                xml: {
                  name: 'geoCoordinates',
                  prefix: 'geo',
                },
              },
            },
            xml: {
              name: 'eventLocation',
              prefix: 'loc',
            },
          },
        },
      };

      const result = sample(schema, options, {});

      expect(result).toMatchInlineSnapshot(`
  "<loc:eventLocation>
    <geo:geoCoordinates loc:latitude="12.345">
      <loc:longitude>67.89</loc:longitude>
    </geo:geoCoordinates>
  </loc:eventLocation>
  "
  `);
    });
  });

  describe('xml nodeType', () => {
    const options = {
      format: 'xml',
    };

    describe('nodeType: "attribute"', () => {
      it('should render property as XML attribute using nodeType: attribute', () => {
        const schema = {
          type: 'object',
          properties: {
            person: {
              type: 'object',
              properties: {
                id: {
                  type: 'integer',
                  xml: {
                    nodeType: 'attribute',
                  },
                  example: 123,
                },
                name: {
                  type: 'string',
                  example: 'Alice',
                },
              },
              xml: {
                name: 'person',
              },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<person id="123">
  <name>Alice</name>
</person>"
`);
      });

      it('should render nodeType: attribute with prefix and namespace (spec example: Person)', () => {
        const spec = {
          components: {
            schemas: {
              Person: {
                type: 'object',
                properties: {
                  id: {
                    type: 'integer',
                    format: 'int32',
                    xml: {
                      nodeType: 'attribute',
                    },
                    example: 123,
                  },
                  name: {
                    type: 'string',
                    xml: {
                      namespace: 'https://example.com/schema/sample',
                      prefix: 'sample',
                    },
                    example: 'example',
                  },
                },
              },
            },
          },
        };

        const schema = { $ref: '#/components/schemas/Person' };
        const result = sample(schema, options, spec);

        expect(result.trim()).toMatchInlineSnapshot(`
"<Person id="123">
  <sample:name xmlns:sample="https://example.com/schema/sample">example</sample:name>
</Person>"
`);
      });

      it('should produce identical output for nodeType: attribute and legacy attribute: true', () => {
        const schemaNodeType = {
          type: 'object',
          properties: {
            item: {
              type: 'object',
              properties: {
                id: {
                  type: 'number',
                  xml: { nodeType: 'attribute', name: 'itemId' },
                  example: 42,
                },
              },
              xml: { name: 'item' },
            },
          },
        };

        const schemaLegacy = {
          type: 'object',
          properties: {
            item: {
              type: 'object',
              properties: {
                id: {
                  type: 'number',
                  xml: { attribute: true, name: 'itemId' },
                  example: 42,
                },
              },
              xml: { name: 'item' },
            },
          },
        };

        const resultNodeType = sample(schemaNodeType, options, {});
        const resultLegacy = sample(schemaLegacy, options, {});
        expect(resultNodeType).toEqual(resultLegacy);
      });
    });

    describe('nodeType: "element"', () => {
      it('should render a basic element', () => {
        const schema = {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              xml: {
                nodeType: 'element',
                name: 'fullName',
              },
              example: 'Alice',
            },
          },
          xml: { name: 'person' },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<person>
  <fullName>Alice</fullName>
</person>"
`);
      });

      it('should wrap array when nodeType: element is set (spec example)', () => {
        const schema = {
          type: 'object',
          xml: { name: 'document' },
          properties: {
            animals: {
              type: 'array',
              xml: { nodeType: 'element' },
              items: {
                type: 'string',
                xml: { name: 'animal' },
              },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<document>
  <animals>
    <animal>string</animal>
  </animals>
</document>"
`);
      });

      it('should wrap array with nodeType: element and custom wrapper name', () => {
        const schema = {
          type: 'object',
          xml: { name: 'document' },
          properties: {
            animals: {
              type: 'array',
              xml: { name: 'aliens', nodeType: 'element' },
              items: {
                type: 'string',
                xml: { name: 'animal' },
              },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<document>
  <aliens>
    <animal>string</animal>
  </aliens>
</document>"
`);
      });

      it('should produce identical output for nodeType: element and legacy wrapped: true on arrays', () => {
        const schemaNodeType = {
          type: 'object',
          properties: {
            books: {
              type: 'array',
              items: { type: 'string', xml: { name: 'book' } },
              xml: { nodeType: 'element', name: 'booksLibrary' },
            },
          },
        };

        const schemaLegacy = {
          type: 'object',
          properties: {
            books: {
              type: 'array',
              items: { type: 'string', xml: { name: 'book' } },
              xml: { wrapped: true, name: 'booksLibrary' },
            },
          },
        };

        const resultNodeType = sample(schemaNodeType, options, {});
        const resultLegacy = sample(schemaLegacy, options, {});
        expect(resultNodeType).toEqual(resultLegacy);
      });
    });

    describe('nodeType: "text"', () => {
      it('should render property as text node inside an element', () => {
        const schema = {
          type: 'object',
          properties: {
            item: {
              type: 'object',
              properties: {
                kind: {
                  type: 'string',
                  xml: { nodeType: 'attribute' },
                  example: 'Cat',
                },
                name: {
                  type: 'string',
                  xml: { nodeType: 'text' },
                  example: 'Fluffy',
                },
              },
              xml: { name: 'animal' },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot('"<animal kind="Cat">Fluffy</animal>"');
      });

      it('should ignore xml.name for nodeType: text', () => {
        const schema = {
          type: 'object',
          properties: {
            wrapper: {
              type: 'object',
              properties: {
                content: {
                  type: 'string',
                  xml: { nodeType: 'text', name: 'ignoredName' },
                  example: 'Hello world',
                },
              },
              xml: { name: 'greeting' },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot('"<greeting>Hello world</greeting>"');
      });
    });

    describe('nodeType: "cdata"', () => {
      it('should render property as CDATA section', () => {
        const schema = {
          type: 'object',
          properties: {
            item: {
              type: 'object',
              properties: {
                content: {
                  type: 'string',
                  xml: { nodeType: 'cdata' },
                  example: '<html>bold</html>',
                },
              },
              xml: { name: 'note' },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<note>
  <![CDATA[<html>bold</html>]]>
</note>"
`);
      });

      it('should ignore xml.name for nodeType: cdata', () => {
        const schema = {
          type: 'object',
          properties: {
            item: {
              type: 'object',
              properties: {
                body: {
                  type: 'string',
                  xml: { nodeType: 'cdata', name: 'shouldBeIgnored' },
                  example: 'raw content',
                },
              },
              xml: { name: 'message' },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<message>
  <![CDATA[raw content]]>
</message>"
`);
      });

      it('should render element with attribute and CDATA content', () => {
        const schema = {
          type: 'object',
          properties: {
            item: {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  xml: { nodeType: 'attribute' },
                  example: 'html',
                },
                body: {
                  type: 'string',
                  xml: { nodeType: 'cdata' },
                  example: '<p>Hello</p>',
                },
              },
              xml: { name: 'content' },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<content type="html">
  <![CDATA[<p>Hello</p>]]>
</content>"
`);
      });
    });

    describe('nodeType: "none"', () => {
      it('should default to none for arrays (items inline under parent)', () => {
        const schema = {
          type: 'object',
          xml: { name: 'document' },
          properties: {
            animals: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<document>
  <animals>string</animals>
</document>"
`);
      });

      it('should allow explicit nodeType: none on an array', () => {
        const schema = {
          type: 'object',
          xml: { name: 'document' },
          properties: {
            animals: {
              type: 'array',
              xml: { nodeType: 'none', name: 'aliens' },
              items: {
                type: 'string',
                xml: { name: 'animal' },
              },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result.trim()).toMatchInlineSnapshot(`
"<document>
  <animal>string</animal>
</document>"
`);
      });

      it('should exclude a primitive property with nodeType: none from XML output', () => {
        const schema = {
          type: 'object',
          xml: { name: 'Product' },
          properties: {
            title: {
              type: 'string',
              example: 'Widget',
              xml: { nodeType: 'element' },
            },
            internalCode: {
              type: 'string',
              example: 'INT-7742-X',
              xml: { nodeType: 'none' },
            },
            visible: {
              type: 'boolean',
              example: true,
              xml: { nodeType: 'element' },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result).not.toContain('internalCode');
        expect(result).not.toContain('INT-7742-X');
        expect(result.trim()).toMatchInlineSnapshot(`
"<Product>
  <title>Widget</title>
  <visible>true</visible>
</Product>"
`);
      });

      it('should exclude a numeric property with nodeType: none from XML output', () => {
        const schema = {
          type: 'object',
          xml: { name: 'Item' },
          properties: {
            name: {
              type: 'string',
              example: 'Test',
            },
            secretScore: {
              type: 'integer',
              example: 42,
              xml: { nodeType: 'none' },
            },
          },
        };
        const result = sample(schema, options, {});

        expect(result).not.toContain('secretScore');
        expect(result).not.toContain('42');
        expect(result.trim()).toMatchInlineSnapshot(`
"<Item>
  <name>Test</name>
</Item>"
`);
      });
    });

    describe('combined nodeTypes (spec-style examples)', () => {
      it('should build XML with attribute + text nodes (Elements With Attributes And Text)', () => {
        const schema = {
          type: 'object',
          properties: {
            pet: {
              type: 'object',
              properties: {
                kind: {
                  type: 'string',
                  xml: { nodeType: 'attribute' },
                  example: 'Cat',
                },
                name: {
                  type: 'string',
                  xml: { nodeType: 'text' },
                  example: 'Fluffy',
                },
              },
              xml: { name: 'animal' },
            },
          },
        };

        const result = sample(schema, options, {});
        expect(result.trim()).toMatchInlineSnapshot('"<animal kind="Cat">Fluffy</animal>"');
      });

      it('should build XML with attribute + cdata nodes', () => {
        const schema = {
          type: 'object',
          properties: {
            entry: {
              type: 'object',
              properties: {
                format: {
                  type: 'string',
                  xml: { nodeType: 'attribute' },
                  example: 'html',
                },
                body: {
                  type: 'string',
                  xml: { nodeType: 'cdata' },
                  example: '<b>important</b>',
                },
              },
              xml: { name: 'entry' },
            },
          },
        };

        const result = sample(schema, options, {});
        expect(result.trim()).toMatchInlineSnapshot(`
"<entry format="html">
  <![CDATA[<b>important</b>]]>
</entry>"
`);
      });

      it('should handle mixed element, attribute and text children', () => {
        const schema = {
          type: 'object',
          properties: {
            item: {
              type: 'object',
              properties: {
                id: {
                  type: 'integer',
                  xml: { nodeType: 'attribute' },
                  example: 1,
                },
                label: {
                  type: 'string',
                  xml: { nodeType: 'element', name: 'label' },
                  example: 'My Item',
                },
                description: {
                  type: 'string',
                  xml: { nodeType: 'text' },
                  example: 'A fine item',
                },
              },
              xml: { name: 'item' },
            },
          },
        };

        const result = sample(schema, options, {});
        expect(result.trim()).toMatchInlineSnapshot(`
"<item id="1">
  <label>My Item</label>
A fine item</item>"
`);
      });

      it('should handle all nodeType values together (Artifact-style schema)', () => {
        const schema = {
          type: 'object',
          xml: { name: 'Artifact' },
          properties: {
            catalogId: {
              type: 'string',
              example: 'ART-2024-001',
              xml: { nodeType: 'attribute' },
            },
            era: {
              type: 'string',
              example: 'Renaissance',
              xml: { name: 'era', nodeType: 'attribute' },
            },
            title: {
              type: 'string',
              example: 'Mona Lisa',
              xml: { nodeType: 'element' },
            },
            description: {
              type: 'string',
              example: 'Portrait painting by Leonardo da Vinci',
              xml: { nodeType: 'text' },
            },
            rawNotes: {
              type: 'string',
              example: '<note>Handle with <b>extreme</b> care</note>',
              xml: { nodeType: 'cdata' },
            },
            internalCode: {
              type: 'string',
              example: 'INT-7742-X',
              xml: { nodeType: 'none' },
            },
          },
        };

        const result = sample(schema, options, {});

        expect(result).not.toContain('internalCode');
        expect(result).not.toContain('INT-7742-X');

        expect(result).toContain('catalogId="ART-2024-001"');
        expect(result).toContain('era="Renaissance"');
        expect(result).toContain('<title>Mona Lisa</title>');
        expect(result).toContain('Portrait painting by Leonardo da Vinci');
        expect(result).toContain('<![CDATA[<note>Handle with <b>extreme</b> care</note>]]>');
      });
    });
  });
});
