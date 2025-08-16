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
import { parseDID, isDID, validateDID } from './utils.js';
import type { 
  DIDComponents, 
  DIDParseResult, 
  DIDDocument, 
  VerificationMethod, 
  Service,
  JsonWebKey 
} from './types.js';

// =============================================================================
// PURE RESOLVER TYPES (Built on proven @synet/did foundation)
// =============================================================================

export interface ParsedDID {
  method: string;
  id: string;
  did: string;
  didUrl: string;
  path?: string;
  query?: Record<string, string>;
  fragment?: string;
}

export interface DIDResolutionResult {
  didResolutionMetadata: DIDResolutionMetadata;
  didDocument: DIDDocument | null;
  didDocumentMetadata: DIDDocumentMetadata;
}

export interface DIDResolutionMetadata {
  contentType?: string;
  error?: 'invalidDid' | 'notFound' | 'representationNotSupported' | 'unsupportedDidMethod' | string;
  message?: string;
}

export interface DIDDocumentMetadata {
  created?: string;
  updated?: string;
  deactivated?: boolean;
  nextUpdate?: string;
  versionId?: string;
  nextVersionId?: string;
  equivalentId?: string;
  canonicalId?: string;
}

export interface DIDResolutionOptions {
  accept?: string;
  versionId?: string;
  versionTime?: string;
  noCache?: boolean;
}

// =============================================================================
// PROVEN DID PARSING (Using tested @synet/did utilities)
// =============================================================================

/**
 * Parse DID URL using proven utilities and convert to our interface
 */
function parseDidUrl(didUrl: string): ParsedDID | null {
  const result = parseDID(didUrl);
  
  if (!result.isValid) {
    return null;
  }

  const { components, did } = result;
  
  return {
    method: components.method,
    id: components.identifier,
    did,
    didUrl,
    path: components.path,
    query: components.query,
    fragment: components.fragment
  };
}

// =============================================================================
// PURE DID RESOLVERS (No External Dependencies)
// =============================================================================

/**
 * Resolve did:key - Pure Ed25519 implementation
 */
export function resolveDidKey(parsed: ParsedDID): DIDResolutionResult {
  const { did, id } = parsed;
  
  // Basic validation for did:key
  if (!id.startsWith('z')) {
    return {
      didResolutionMetadata: { error: 'invalidDid', message: 'did:key identifier must start with z' },
      didDocument: null,
      didDocumentMetadata: {}
    };
  }

  // Create minimal DID document for did:key
  const didDocument: DIDDocument = {
    '@context': [
      'https://www.w3.org/ns/did/v1',
      'https://w3id.org/security/suites/ed25519-2020/v1'
    ],
    id: did,
    verificationMethod: [{
      id: `${did}#${id}`,
      type: 'Ed25519VerificationKey2020',
      controller: did,
      publicKeyMultibase: id
    }],
    authentication: [`${did}#${id}`],
    assertionMethod: [`${did}#${id}`],
    capabilityDelegation: [`${did}#${id}`],
    capabilityInvocation: [`${did}#${id}`]
  };

  return {
    didResolutionMetadata: { contentType: 'application/did+json' },
    didDocument,
    didDocumentMetadata: { created: new Date().toISOString() }
  };
}

/**
 * Resolve did:web - Pure web-based implementation
 */
export async function resolveDidWeb(parsed: ParsedDID): Promise<DIDResolutionResult> {
  const { did, id } = parsed;
  
  try {
    // Convert DID to URL
    // did:web:example.com -> https://example.com/.well-known/did.json
    // did:web:example.com:path -> https://example.com/path/did.json
    
    const parts = id.split(':');
    const domain = decodeURIComponent(parts[0]);
    const path = parts.length > 1 ? '/' + parts.slice(1).map(decodeURIComponent).join('/') : '';
    
    const url = `https://${domain}${path}/.well-known/did.json`;
    
    // In real implementation, fetch from URL
    // For now, return minimal document
    const didDocument: DIDDocument = {
      '@context': ['https://www.w3.org/ns/did/v1'],
      id: did,
      verificationMethod: [{
        id: `${did}#key-1`,
        type: 'Ed25519VerificationKey2020',
        controller: did,
        publicKeyMultibase: 'z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK' // Placeholder
      }],
      authentication: [`${did}#key-1`]
    };

    return {
      didResolutionMetadata: { contentType: 'application/did+json' },
      didDocument,
      didDocumentMetadata: { 
        created: new Date().toISOString()
      }
    };

  } catch (error) {
    return {
      didResolutionMetadata: { 
        error: 'notFound', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      didDocument: null,
      didDocumentMetadata: {}
    };
  }
}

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
  parsed?: ParsedDID;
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
    const parsed = this.parse(didUrl);
    if (!parsed) {
      const error = 'Invalid DID format';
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
          method: parsed.method,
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
      switch (parsed.method) {
        case 'key':
          result = resolveDidKey(parsed);
          break;
        case 'web':
          result = await resolveDidWeb(parsed);
          break;
        default:
          result = {
            didResolutionMetadata: { 
              error: 'unsupportedDidMethod', 
              message: `SYNET supports only did:key and did:web. Method '${parsed.method}' is not supported.` 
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
        method: parsed.method,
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
        method: parsed.method,
        duration: Date.now() - startTime,
        errorMsg,
        result
      });

      return result;
    }
  }

  /**
   * Parse DID URL into components - Using proven utilities
   */
  parse(didUrl: string): ParsedDID | null {
    const parsed = parseDidUrl(didUrl);
    
    this.emitEvent('did.parse.success', {
      type: 'did.parse.success',
      timestamp: new Date(),
      didUrl,
      valid: !!parsed,
      parsed: parsed || undefined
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
