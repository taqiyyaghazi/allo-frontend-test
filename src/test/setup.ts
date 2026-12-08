class ResizeObserverStub {
  observe () {}
  unobserve () {}
  disconnect () {}
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = ResizeObserverStub
}

if (typeof globalThis.visualViewport === 'undefined') {
  Object.defineProperty(globalThis, 'visualViewport', {
    value: {
      width: 1024,
      height: 768,
      offsetLeft: 0,
      offsetTop: 0,
      pageLeft: 0,
      pageTop: 0,
      scale: 1,
      addEventListener () {},
      removeEventListener () {},
      dispatchEvent () { return true },
    },
    configurable: true,
    writable: true,
  })
}
