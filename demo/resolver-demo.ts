/**
 * DID Resolver Unit Demo
 * 
 * Demonstrates the DID Resolver Unit capabilities:
 * - DID parsing and resolution
 * - Built-in caching
 * - Event monitoring
 * - Method resolver registration
 */

import { DIDResolverUnit } from '../src/index';
import type { DIDResolver, DIDResolutionResult, DIDParseEvent, DIDResolveEvent } from '../src/index';

async function main() {
  console.log('🔮 DID Resolver Unit Demo\n');

  // Create resolver with events enabled
  const resolver = DIDResolverUnit.create({
    cache: true,
    emitEvents: true
  });

  console.log('📡 Setting up event listeners...\n');

  // Listen to events with proper typing
  resolver.on('did.parse.success', (event) => {
    const parseEvent = event as DIDParseEvent;
    console.log(`✅ Parse success: ${parseEvent.didUrl} → ${parseEvent.parsed?.method}:${parseEvent.parsed?.id}`);
  });

  resolver.on('did.resolve.success', (event) => {
    const resolveEvent = event as DIDResolveEvent;
    console.log(`🎯 Resolve success: ${resolveEvent.did} (${resolveEvent.duration}ms)`);
  });

  resolver.on('did.resolve.error', (event) => {
    const resolveEvent = event as DIDResolveEvent;
    console.log(`❌ Resolve error: ${resolveEvent.did} → ${resolveEvent.errorMsg}`);
  });

  resolver.on('did.resolve.cache', (event) => {
    const resolveEvent = event as DIDResolveEvent;
    console.log(`⚡ Cache hit: ${resolveEvent.did} (${resolveEvent.duration}ms)`);
  });

  // Show initial status
  console.log(resolver.whoami());
  console.log();

  console.log('🧪 Running DID resolution scenarios...\n');

  // 1. Parse various DID formats
  console.log('--- Scenario 1: DID Parsing ---');
  const testDids = [
    'did:web:example.com',
    'did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK',
    'did:uport:2nQtiQG6Cgm1GYTBaaKAgr76uY7iSexUkqX/some/path?foo=bar#key1',
    'invalid-did',
    ''
  ];

  testDids.forEach(did => {
    const result = resolver.parse(did);
    console.log(`Parse "${did}": ${result ? '✅ Valid' : '❌ Invalid'}`);
  });

  console.log();

  // 2. Add a mock resolver
  console.log('--- Scenario 2: Adding Mock Resolver ---');
  
  const mockResolver: DIDResolver = async (did, parsed, resolver, options) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      didResolutionMetadata: { 
        contentType: 'application/did+json' 
      },
      didDocument: {
        '@context': ['https://www.w3.org/ns/did/v1'],
        id: did,
        verificationMethod: [
          {
            id: `${did}#keys-1`,
            type: 'Ed25519VerificationKey2020',
            controller: did,
            publicKeyMultibase: 'z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK'
          }
        ],
        authentication: [`${did}#keys-1`],
        service: [
          {
            id: `${did}#service-1`,
            type: 'LinkedDomains',
            serviceEndpoint: 'https://example.com'
          }
        ]
      },
      didDocumentMetadata: {
        created: new Date().toISOString()
      }
    };
  };

  resolver.addResolver('example', mockResolver);
  console.log(`Supported methods: ${resolver.getSupportedMethods().join(', ')}`);
  console.log();

  // 3. Resolution examples
  console.log('--- Scenario 3: DID Resolution ---');
  
  try {
    // Valid resolution
    const result1 = await resolver.resolve('did:example:123456');
    console.log(`✅ Resolution successful: ${result1.didDocument?.id}`);
    
    // Cache test - should be faster
    const result2 = await resolver.resolve('did:example:123456');
    console.log(`⚡ Second resolution (cached): ${result2.didDocument?.id}`);
    
    // Unsupported method
    const result3 = await resolver.resolve('did:unsupported:123');
    console.log(`❌ Unsupported method: ${result3.didResolutionMetadata.error}`);
    
    // Invalid DID
    const result4 = await resolver.resolve('invalid-did-format');
    console.log(`❌ Invalid DID: ${result4.didResolutionMetadata.error}`);
    
  } catch (error) {
    console.error('Error during resolution:', error);
  }

  console.log();

  // 4. AI Integration potential
  console.log('--- Scenario 4: AI Integration Ready ---');
  const contract = resolver.teach();
  console.log(`Teaching contract: ${contract.unitId}`);
  console.log(`Available capabilities: resolve, parse, addResolver, clearCache, getSupportedMethods`);
  console.log(`Schema methods: resolve, parse, addResolver, clearCache, getSupportedMethods`);

  console.log('\n🎉 Demo complete!\n');
  
  console.log('💡 Key Benefits:');
  console.log('• 🔍 Built-in DID parsing with comprehensive validation');
  console.log('• ⚡ Automatic caching for performance optimization');
  console.log('• 📊 Real-time event monitoring for debugging');
  console.log('• 🔧 Method resolver registration for extensibility');
  console.log('• 🤖 Ready for AI integration via Unit Architecture');
  console.log('• 🎯 Zero dependencies beyond Unit Architecture');
}

// Handle any errors
main().catch(console.error);
