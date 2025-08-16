/**
 * Pure Unit Architecture DID Resolver
 * 
 * ZERO DEPENDENCIES - resolves only what SYNET actually needs:
 * - did:key (Ed25519 keys)
 * - did:web (Domain-based)
 * 
 * No blockchain, no external networks, no complexity.
 * Pure consciousness-based architecture.
 * 
 * @author SYNET ALPHA
 * @version 1.0.0
 */

import { 
  Unit, 
  createUnitSchema, 
  type UnitProps, 
  type TeachingContract,
  type UnitCore,
  type Capabilities,
  type Schema,
  type Validator,
  type Event
} from '@synet/unit';
import { 
  Capabilities as CapabilitiesClass, 
  Schema as SchemaClass, 
  Validator as ValidatorClass 
} from '@synet/unit';

// Import proven utilities and types
import { 
    parseDID, 
    isDID, 
    validateDID,
    resolveDidKey,
    resolveDidWeb,
 } from './utils.js';
import type { 
  DIDComponents, 
  DIDParseResult, 
  DIDDocument, 
  VerificationMethod, 
  Service,
  JsonWebKey,
  DIDResolutionResult,
  DIDResolutionMetadata,
  DIDDocumentMetadata,
  DIDResolutionOptions
} from './types.js';

// No conversion needed - use proven types directly
export { parseDID } from './utils.js';

// =============================================================================
// PURE UNIT ARCHITECTURE DID RESOLVER
// =============================================================================

interface PureDIDResolverConfig {
  cache?: boolean;
  emitEvents?: boolean;
}

interface PureDIDResolverProps extends UnitProps {
  cache: boolean;
  emitEvents: boolean;
  _cache?: Map<string, DIDResolutionResult>;
}

// Event types
export interface DIDResolveEvent extends Event {
  type: 'did.resolve.success' | 'did.resolve.error' | 'did.resolve.cache';
  timestamp: Date;
  did: string;
  method: string;
  duration: number;
  cached?: boolean;
  errorMsg?: string;
  result?: DIDResolutionResult;
}

export interface DIDParseEvent extends Event {
  type: 'did.parse.success' | 'did.parse.error';
  timestamp: Date;
  didUrl: string;
  valid: boolean;
  errorMsg?: string;
  parsed?: DIDParseResult;
}

/**
 * Pure DID Resolver Unit - Zero Dependencies
 * 
 * Resolves only what SYNET needs:
 * - did:key (Ed25519 cryptographic DIDs)
 * - did:web (Domain-based DIDs)
 * 
 * No blockchain, no external networks, pure consciousness architecture.
 */
export class PureDIDResolverUnit extends Unit<PureDIDResolverProps> {
  
  // Protected constructor enables evolution - Unit Architecture Doctrine 4
  protected constructor(props: PureDIDResolverProps) {
    super(props);
  }

  // v1.0.9 Consciousness Trinity Implementation
  protected build(): UnitCore {
    const capabilities = CapabilitiesClass.create(this.dna.id, {
      resolve: (...args: unknown[]) => this.resolve(args[0] as string, args[1] as DIDResolutionOptions),
      parse: (...args: unknown[]) => this.parse(args[0] as string),
      clearCache: (...args: unknown[]) => this.clearCache(),
      getSupportedMethods: (...args: unknown[]) => this.getSupportedMethods()
    });

    const schema = SchemaClass.create(this.dna.id, {
      resolve: {
        name: 'resolve',
        description: 'Resolve DID to DID Document (SYNET: did:key, did:web only)',
        parameters: {
          type: 'object',
          properties: {
            did: { type: 'string', description: 'DID to resolve' },
            options: { type: 'object', description: 'Resolution options' }
          },
          required: ['did']
        },
        response: { type: 'object' }
      },
      parse: {
        name: 'parse',
        description: 'Parse DID URL into components',
        parameters: {
          type: 'object',
          properties: {
            didUrl: { type: 'string', description: 'DID URL to parse' }
          },
          required: ['didUrl']
        },
        response: { type: 'object' }
      },
      clearCache: {
        name: 'clearCache',
        description: 'Clear the resolution cache',
        parameters: { type: 'object', properties: {} },
        response: { type: 'void' }
      },
      getSupportedMethods: {
        name: 'getSupportedMethods',
        description: 'Get list of supported DID methods',
        parameters: { type: 'object', properties: {} },
        response: { type: 'array' }
      }
    });

    const validator = ValidatorClass.create({
      unitId: this.dna.id,
      capabilities,
      schema,
      strictMode: false
    });

    return { capabilities, schema, validator };
  }

  // Consciousness Trinity Access
  capabilities(): Capabilities { return this._unit.capabilities; }
  schema(): Schema { return this._unit.schema; }
  validator(): Validator { return this._unit.validator; }

  /**
   * Create Pure DID Resolver unit
   */
  static create(config: PureDIDResolverConfig = {}): PureDIDResolverUnit {
    const props: PureDIDResolverProps = {
      dna: createUnitSchema({
        id: 'pure-did-resolver',
        version: '1.0.0'
      }),
      cache: config.cache ?? true,
      emitEvents: config.emitEvents ?? false,
      _cache: config.cache ? new Map() : undefined
    };

    return new PureDIDResolverUnit(props);
  }

  // =============================================================================
  // NATIVE CAPABILITIES
  // =============================================================================

  /**
   * Resolve DID to DID Document - Pure SYNET implementation
   */
  async resolve(didUrl: string, options: DIDResolutionOptions = {}): Promise<DIDResolutionResult> {
    const startTime = Date.now();
    
    // Parse DID first
    const parseResult = this.parse(didUrl);
    if (!parseResult.isValid) {
      const error = parseResult.error || 'Invalid DID format';
      const result: DIDResolutionResult = {
        didResolutionMetadata: { error: 'invalidDid', message: error },
        didDocument: null,
        didDocumentMetadata: {}
      };
      
      this.emitEvent('did.resolve.error', {
        type: 'did.resolve.error',
        timestamp: new Date(),
        did: didUrl,
        method: 'unknown',
        duration: Date.now() - startTime,
        errorMsg: error,
        result
      });
      
      return result;
    }

    // Check cache first
    if (this.props.cache && !options.noCache) {
      const cached = this.props._cache?.get(didUrl);
      if (cached) {
        this.emitEvent('did.resolve.cache', {
          type: 'did.resolve.cache',
          timestamp: new Date(),
          did: didUrl,
          method: parseResult.components.method,
          duration: Date.now() - startTime,
          cached: true,
          result: cached
        });
        return cached;
      }
    }

    try {
      let result: DIDResolutionResult;

      // Pure SYNET resolution - only methods we actually use
      switch (parseResult.components.method) {
        case 'key':
          result = resolveDidKey(parseResult);
          break;
        case 'web':
          result = await resolveDidWeb(parseResult);
          break;
        default:
          result = {
            didResolutionMetadata: { 
              error: 'unsupportedDidMethod', 
              message: `SYNET supports only did:key and did:web. Method '${parseResult.components.method}' is not supported.` 
            },
            didDocument: null,
            didDocumentMetadata: {}
          };
      }

      // Cache successful results
      if (this.props.cache && result.didResolutionMetadata?.error !== 'notFound') {
        this.props._cache?.set(didUrl, result);
      }

      this.emitEvent('did.resolve.success', {
        type: 'did.resolve.success',
        timestamp: new Date(),
        did: didUrl,
        method: parseResult.components.method,
        duration: Date.now() - startTime,
        result
      });

      return result;

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      const result: DIDResolutionResult = {
        didResolutionMetadata: { error: 'notFound', message: errorMsg },
        didDocument: null,
        didDocumentMetadata: {}
      };

      this.emitEvent('did.resolve.error', {
        type: 'did.resolve.error',
        timestamp: new Date(),
        did: didUrl,
        method: parseResult.components.method,
        duration: Date.now() - startTime,
        errorMsg,
        result
      });

      return result;
    }
  }

  /**
   * Parse DID URL into components - Using proven utilities directly
   */
  parse(didUrl: string): DIDParseResult {
    const parsed = parseDID(didUrl);
    
    this.emitEvent('did.parse.success', {
      type: 'did.parse.success',
      timestamp: new Date(),
      didUrl,
      valid: parsed.isValid,
      parsed: parsed
    });

    return parsed;
  }

  /**
   * Clear resolution cache
   */
  clearCache(): void {
    this.props._cache?.clear();
  }

  /**
   * Get supported DID methods (SYNET only)
   */
  getSupportedMethods(): string[] {
    return ['key', 'web'];
  }

  // =============================================================================
  // UNIT ARCHITECTURE METHODS
  // =============================================================================

  whoami(): string {
    const cacheStatus = this.props.cache ? 'enabled' : 'disabled';
    const eventsStatus = this.props.emitEvents ? 'enabled' : 'disabled';
    
    return `Pure DID Resolver Unit [${this.dna.id}] v${this.dna.version}
• Methods: key, web (SYNET only)
• Cache: ${cacheStatus}
• Events: ${eventsStatus}
• Zero Dependencies: ✅`;
  }

  teach(): TeachingContract {
    return {
      unitId: this.dna.id,
      capabilities: this._unit.capabilities,
      schema: this._unit.schema,
      validator: this._unit.validator
    };
  }

  help(): string {
    return `
Pure DID Resolver Unit - Zero Dependencies SYNET Resolution

Native Capabilities:
• resolve(did, options?) - Resolve SYNET DIDs (did:key, did:web)
• parse(didUrl) - Parse DID URL into components
• clearCache() - Clear resolution cache
• getSupportedMethods() - List supported methods ['key', 'web']

SYNET-First Design:
• Only resolves what SYNET actually uses
• Zero external dependencies
• Pure Unit Architecture consciousness
• No blockchain complexity
• Built for AI agents and identity systems

Usage:
  const resolver = PureDIDResolverUnit.create({ 
    cache: true, 
    emitEvents: true 
  });
  
  // Resolve SYNET DIDs
  const keyResult = await resolver.resolve('did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK');
  const webResult = await resolver.resolve('did:web:example.com');

Learning:
  ai.learn([resolver.teach()]);
  const result = await ai.execute('pure-did-resolver.resolve', 'did:key:abc123');

Events (when emitEvents: true):
• did.resolve.success - Successful resolution
• did.resolve.error - Resolution failed  
• did.resolve.cache - Cache hit
• did.parse.success - DID parsed successfully
    `;
  }

  // =============================================================================
  // PRIVATE HELPERS
  // =============================================================================

  private emitEvent(eventType: string, data: DIDResolveEvent | DIDParseEvent): void {
    if (!this.props.emitEvents) return;
    
    try {
      // Use the Unit's built-in emit method
      this.emit(data);
    } catch (error) {
      // Silent fail - don't break resolution for event errors
    }
  }
}
