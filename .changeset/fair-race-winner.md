---
"@redux-saga/simple-saga-monitor": patch
---

Mark the right winner of a `race`. With an array of effects the first effect was always marked as the winner, whichever one won, and the effect that made a race fail was never marked.
