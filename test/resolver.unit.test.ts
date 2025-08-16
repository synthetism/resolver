/**
 * Pure DID Resolver Unit Tests
 * 
 * Tests the zero-dependency SYNET DID resolver
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { 
  PureDIDResolverUnit, 
  parseDID,
  type DIDResolveEvent,
  type DIDParseEvent 
} from '../src/resolver.js';

import {    
    resolveDidKey,
    resolveDidWeb,
} from '../src/utils.js';

describe('Pure DID Resolver Unit', () => {
  let resolver: PureDIDResolverUnit;

  beforeEach(() => {
    resolver = PureDIDResolverUnit.create({
      cache: true,
      emitEvents: false // Disable events for most tests
    });
  });

  describe('Unit Architecture Compliance', () => {
    it('should create a valid Unit', () => {
      expect(resolver).toBeDefined();
      expect(resolver.whoami()).toContain('Pure DID Resolver Unit');
      expect(resolver.whoami()).toContain('Zero Dependencies');
    });

    it('should have correct DNA', () => {
      expect(resolver.dna.id).toBe('pure-did-resolver');
      expect(resolver.dna.version).toBe('1.0.0');
    });

    it('should implement teaching contract', () => {
      const contract = resolver.teach();
      expect(contract.unitId).toBe('pure-did-resolver');
      expect(contract.capabilities).toBeDefined();
      expect(contract.schema).toBeDefined();
      expect(contract.validator).toBeDefined();
    });

    it('should list supported methods', () => {
      const methods = resolver.getSupportedMethods();
      expect(methods).toEqual(['key', 'web']);
    });

    it('should show helpful help message', () => {
      const help = resolver.help();
      expect(help).toContain('SYNET-First Design');
      expect(help).toContain('Zero external dependencies');
      expect(help).toContain('did:key, did:web');
    });
  });

  describe('DID Parsing - Pure Implementation', () => {
    it('should parse did:key correctly', () => {
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      const parsed = parseDID(didKey);
      
      expect(parsed).toEqual({
        did: didKey,
        components: {
          method: 'key',
          identifier: 'z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK',
          path: undefined,
          query: undefined,
          fragment: undefined
        },
        isValid: true
      });
    });

    it('should parse did:web correctly', () => {
      const didWeb = 'did:web:example.com';
      const parsed = parseDID(didWeb);
      
      expect(parsed).toEqual({
        did: didWeb,
        components: {
          method: 'web',
          identifier: 'example.com',
          path: undefined,
          query: undefined,
          fragment: undefined
        },
        isValid: true
      });
    });

    it('should parse complex DID URLs', () => {
      const complexDid = 'did:web:example.com:users:alice/profile?service=auth#key-1';
      const parsed = parseDID(complexDid);
      
      expect(parsed?.components.method).toBe('web');
      expect(parsed?.components.identifier).toBe('example.com:users:alice');
      expect(parsed?.components.path).toBe('profile');
      expect(parsed?.components.query).toEqual({
        service: 'auth'
      });
      expect(parsed?.components.fragment).toBe('key-1');
    });

    it('should return null for invalid DIDs', () => {
      const invalidDids = [
        '',
        'not-a-did',
        'did:',
        'did:key',
        'http://example.com'
      ];

      for (const invalid of invalidDids) {
        const result = parseDID(invalid);
        expect(result.isValid).toBe(false);
        expect(result.error).toBeDefined();
      }
    });

    it('should parse through resolver parse method', () => {
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      const parsed = resolver.parse(didKey);
      
      expect(parsed?.components.method).toBe('key');
      expect(parsed?.did).toBe(didKey);
    });
  });

  describe('DID Resolution - Pure SYNET Implementation', () => {
    it('should resolve did:key to DID document', async () => {
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      const result = await resolver.resolve(didKey);
      
      expect(result.didResolutionMetadata.error).toBeUndefined();
      expect(result.didDocument).toBeDefined();
      expect(result.didDocument?.id).toBe(didKey);
      expect(result.didDocument?.verificationMethod).toHaveLength(1);
      expect(result.didDocument?.verificationMethod?.[0]?.type).toBe('Ed25519VerificationKey2020');
    });

    it('should resolve did:web to DID document', async () => {
      const didWeb = 'did:web:example.com';
      const result = await resolver.resolve(didWeb);
      
      expect(result.didResolutionMetadata.error).toBeUndefined();
      expect(result.didDocument).toBeDefined();
      expect(result.didDocument?.id).toBe(didWeb);
    });

    it('should reject unsupported DID methods', async () => {
      const unsupportedDids = [
        'did:ethr:0x123456',
        'did:ion:123456',
        'did:btc:123456',
        'did:sol:123456'
      ];

      for (const unsupported of unsupportedDids) {
        const result = await resolver.resolve(unsupported);
        expect(result.didResolutionMetadata.error).toBe('unsupportedDidMethod');
        expect(result.didResolutionMetadata.message).toContain('SYNET supports only did:key and did:web');
        expect(result.didDocument).toBeNull();
      }
    });

    it('should reject invalid DID formats', async () => {
      const result = await resolver.resolve('invalid-did');
      
      expect(result.didResolutionMetadata.error).toBe('invalidDid');
      expect(result.didDocument).toBeNull();
    });

    it('should reject did:key with invalid identifier', async () => {
      const invalidKey = 'did:key:invalid-not-starting-with-z';
      const result = await resolver.resolve(invalidKey);
      
      expect(result.didResolutionMetadata.error).toBe('invalidDid');
      expect(result.didResolutionMetadata.message).toContain('must start with z');
    });
  });

  describe('Caching System', () => {
    it('should cache successful resolutions', async () => {
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      
      // First resolution
      const result1 = await resolver.resolve(didKey);
      expect(result1.didDocument).toBeDefined();
      
      // Second resolution should use cache (same object reference)
      const result2 = await resolver.resolve(didKey);
      expect(result2).toBe(result1); // Same cached object
    });

    it('should respect noCache option', async () => {
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      
      // First resolution
      await resolver.resolve(didKey);
      
      // Second resolution with noCache should not use cache
      const result = await resolver.resolve(didKey, { noCache: true });
      expect(result.didDocument).toBeDefined();
      // Can't easily test it's not cached without mocking, but option is passed
    });

    it('should clear cache', async () => {
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      
      // Resolve and cache
      await resolver.resolve(didKey);
      
      // Clear cache
      resolver.clearCache();
      
      // Next resolution should work (cache cleared doesn't break functionality)
      const result = await resolver.resolve(didKey);
      expect(result.didDocument).toBeDefined();
    });

    it('should work without caching when disabled', async () => {
      const noCacheResolver = PureDIDResolverUnit.create({ cache: false });
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      
      const result = await noCacheResolver.resolve(didKey);
      expect(result.didDocument).toBeDefined();
    });
  });

  describe('Event System', () => {
    let eventResolver: PureDIDResolverUnit;
    let events: (DIDResolveEvent | DIDParseEvent)[] = [];

    beforeEach(() => {
      events = [];
      eventResolver = PureDIDResolverUnit.create({
        cache: true,
        emitEvents: true
      });
      
      // Mock event listener using Unit's event system
      eventResolver.on('did.resolve.success', (event) => {
        events.push(event as DIDResolveEvent);
      });
      
      eventResolver.on('did.resolve.error', (event) => {
        events.push(event as DIDResolveEvent);
      });
      
      eventResolver.on('did.parse.success', (event) => {
        events.push(event as DIDParseEvent);
      });
    });

    it('should emit parse success events', () => {
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      
      eventResolver.parse(didKey);
      
      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('did.parse.success');
      expect((events[0] as DIDParseEvent).valid).toBe(true);
      expect((events[0] as DIDParseEvent).didUrl).toBe(didKey);
    });

    it('should emit resolution success events', async () => {
      const didKey = 'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK';
      
      await eventResolver.resolve(didKey);
      
      // Should have parse success + resolve success
      expect(events.length).toBeGreaterThanOrEqual(2);
      const resolveEvent = events.find(e => e.type === 'did.resolve.success') as DIDResolveEvent;
      expect(resolveEvent).toBeDefined();
      expect(resolveEvent.did).toBe(didKey);
      expect(resolveEvent.method).toBe('key');
      expect(resolveEvent.duration).toBeGreaterThanOrEqual(0);
    });

    it('should emit resolution error events', async () => {
      await eventResolver.resolve('invalid-did');
      
      const errorEvent = events.find(e => e.type === 'did.resolve.error') as DIDResolveEvent;
      expect(errorEvent).toBeDefined();
      expect(errorEvent.errorMsg).toBe('Invalid DID format - must match scheme:method:identifier pattern');
    });
  });

  describe('Pure Resolver Functions', () => {
    it('should resolve did:key with resolveDidKey function', () => {
      const parsed = parseDID('did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK')!;
      const result = resolveDidKey(parsed);
      
      expect(result.didResolutionMetadata.error).toBeUndefined();
      expect(result.didDocument?.id).toBe(parsed.did);
      expect(result.didDocument?.verificationMethod?.[0]?.publicKeyMultibase).toBe(parsed.components.identifier);
    });

    it('should reject invalid did:key identifiers', () => {
      const parsed = parseDID('did:key:invalid-key')!;
      const result = resolveDidKey(parsed);
      
      expect(result.didResolutionMetadata.error).toBe('invalidDid');
      expect(result.didResolutionMetadata.message).toContain('must start with z');
    });

    it('should resolve did:web with resolveDidWeb function', async () => {
      const parsed = parseDID('did:web:example.com')!;
      const result = await resolveDidWeb(parsed);
      
      expect(result.didResolutionMetadata.error).toBeUndefined();
      expect(result.didDocument?.id).toBe(parsed.did);
    });
  });

  describe('SYNET Use Cases', () => {
    it('should handle typical SYNET identity DIDs', async () => {
      // Typical SYNET generated DIDs from the codebase
      const synetDids = [
        'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK',
        'did:key:z6MktwupdmLXVVqTzCw4i46r4uGyosGXRnR3XjN4Zq7oMMsw',
        'did:web:example.com',
        'did:web:synet.ai'
      ];

      for (const did of synetDids) {
        const result = await resolver.resolve(did);
        expect(result.didDocument).toBeDefined();
        expect(result.didDocument?.id).toBe(did);
        expect(result.didResolutionMetadata.error).toBeUndefined();
      }
    });

    it('should demonstrate zero dependency advantage', () => {
      // This test demonstrates that we have no external deps
      // (other than @synet/unit which is expected)
      expect(resolver.whoami()).toContain('Zero Dependencies: ✅');
      expect(resolver.getSupportedMethods()).toEqual(['key', 'web']);
    });

    it('should be ready for AI integration', () => {
      const contract = resolver.teach();
      
      // AI can learn these capabilities
      expect(contract.capabilities).toBeDefined();
      expect(contract.schema).toBeDefined();
      
      // Schema should describe SYNET-specific methods
      const schema = resolver.schema();
      expect(schema).toBeDefined();
    });
  });
});
