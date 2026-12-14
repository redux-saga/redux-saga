---
"babel-plugin-redux-saga": patch
---

Fix "Unexpected falsy value: undefined" when Babel loads the plugin in async mode, for example through `babel-loader`. The ESM entry of the package had no default export, because the source used `module.exports`. The source now uses `export default`, so both the ESM and the CommonJS entries export the plugin.
