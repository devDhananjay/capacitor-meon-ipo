# Examples

Example implementations for Angular, React, and Vue with Ionic 7.

## Files

1. **angular-example.ts** - Angular/TypeScript
2. **react-example.tsx** - React/TypeScript
3. **vue-example.vue** - Vue 3

## Basic Usage

```typescript
import { MeonIPO } from 'capacitor-meon-ipo';

// Open IPO
await MeonIPO.open({
  companyName: 'ndaindia',
  mode: 'iframe'
});

// Close viewer
await MeonIPO.close();
```
