---
'@redux-saga/core': patch
'redux-saga': patch
---

Fix `flush` throwing on channels using `buffers.none()`, including event channels created without a buffer.
