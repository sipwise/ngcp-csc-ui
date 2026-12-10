// No console.log() / setTimeout
// console.log = jest.fn(() => { throw new Error('Do not use console.log() in production') })
jest.setTimeout(1000)

// Make Vue available globally for @vue/test-utils
global.Vue = require('vue')

// jest speedup when errors are part of the game
// Error.stackTraceLimit = 0

// do this to make sure we don't get multiple hits from both webpacks when running SSR
setTimeout(() => {
    // do nothing
}, 1)
