const js = require('@eslint/js');

module.exports = [
  {
    ignores: [
      'node_modules/**',
      'portfolio-clean.zip',
      'index-phase1.html',
      'style-phase2.css',
      'game/**',
      'courses/**',
      'demos/**'
    ]
  },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: {
        require: 'readonly',
        module: 'readonly',
        process: 'readonly',
        __dirname: 'readonly',
        Buffer: 'readonly',
        window: 'readonly',
        document: 'readonly',
        localStorage: 'readonly',
        fetch: 'readonly',
        console: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        IntersectionObserver: 'readonly',
        MutationObserver: 'readonly',
        URL: 'readonly',
        FormData: 'readonly',
        navigator: 'readonly',
        location: 'readonly',
        performance: 'readonly',
        history: 'readonly',
        AbortController: 'readonly',
        FileReader: 'readonly',
        Blob: 'readonly',
        CSS: 'readonly',
        confirm: 'readonly',
        self: 'readonly',
        caches: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-undef': 'warn'
    }
  }
];
