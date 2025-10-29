# Claude Development Guidelines

## About

This is a PoC project to build a high-fidelity Data Quality dashboard UI. We will use VueJS, TailwindCSS and ChartJS for most. The backend is there only to send us fabricated data that can be used with the dashboard UI. Our objective is to build out the front-end components, not the backend.

## Vue Component Format

**IMPORTANT**: 
- The target environment has no build system, so runtime-only Vue is used
- This project does NOT use `.vue` Single File Components (SFCs).
- Prefer CDN link for libraries over NPM import

### Component Structure

All Vue components must be written as plain JavaScript (`.js`) files with the following structure:

```javascript
export default {
  name: 'ComponentName',
  props: { /* ... */ },
  data() { /* ... */ },
  computed: { /* ... */ },
  watch: { /* ... */ },
  mounted() { /* ... */ },
  methods: { /* ... */ },

  // Template MUST be the last property
  template: `
    <div>
      <!-- Component HTML here -->
    </div>
  `
};
```

### Key Rules

1. **No `.vue` files**: Always create components as `.js` files
2. **Template positioning**: The `template` property must always be placed at the end of the component object
3. **Import paths**: Use `.js` extension in imports (e.g., `import Component from './Component.js'`)

### Example

```javascript
// ✅ Correct: MyComponent.js
export default {
  name: 'MyComponent',
  props: {
    data: Object
  },
  data() {
    return {
      count: 0
    };
  },
  methods: {
    increment() {
      this.count++;
    }
  },
  template: `
    <div>
      <p>Count: {{ count }}</p>
      <button @click="increment">Increment</button>
    </div>
  `
};
```

```javascript
// ❌ Wrong: MyComponent.vue
<template>
  <div>...</div>
</template>
<script>
export default { ... }
</script>
```

## Data Quality

The dashboard will show multiple data quality dimensions. Namely, 

- Assertion (Explicit DQ rule results)
- Anomaly Detection (Outlier detection)
- Profiling (including completeness scores)
- Volumetrics 
