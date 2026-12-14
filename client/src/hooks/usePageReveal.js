import { useLayoutEffect } from 'react'

const targetSelector = '[data-page-reveal]'
const duration = 440
const stagger = 95
const maxDelay = 520

export default function usePageReveal(pathname) {
  useLayoutEffect(() => {
    const root = document.getElementById('root')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!root || reducedMotion.matches || typeof root.animate !== 'function') return undefined

    const isAuthPage = /^\/(login|signup)\/?$/i.test(pathname)
    const startupLoader = isAuthPage ? document.querySelector('.startup-loader') : null
    const revealed = new Set()
    const running = new Map()

    function cancelAnimation(element) {
      running.get(element)?.cancel()
      running.delete(element)
    }

    function animate(elements) {
      if (reducedMotion.matches || startupLoader?.isConnected) return

      const visible = []
      const batch = new Set(revealed)
      for (const element of elements) {
        const group = element.dataset.pageReveal
        if (!element.isConnected || batch.has(group) || element.contains(document.activeElement)) continue
        const { width, height, top, bottom } = element.getBoundingClientRect()
        if (!width || !height || bottom <= 0 || top >= window.innerHeight) continue
        batch.add(group)
        visible.push({ element, top })
      }

      visible.sort((first, second) => first.top - second.top)
      const delayStep = Math.min(isAuthPage ? 135 : stagger, maxDelay / Math.max(1, visible.length - 1))

      visible.forEach(({ element }, index) => {
        revealed.add(element.dataset.pageReveal)
        const entry = element.animate([
          { opacity: 0.35, translate: '0 -8px', scale: '0.975' },
          { opacity: 1, translate: 'none', scale: 'none' },
        ], {
          duration: isAuthPage ? 620 : duration,
          delay: index * delayStep,
          easing: isAuthPage ? 'cubic-bezier(0.22, 0.61, 0.36, 1)' : 'cubic-bezier(0.2, 0.8, 0.2, 1)',
          fill: 'backwards',
        })
        running.set(element, entry)
        entry.addEventListener('finish', () => running.delete(element), { once: true })
      })
    }

    function finishFocusedGroup(event) {
      cancelAnimation(event.target.closest(targetSelector))
    }

    function respectMotionChange() {
      if (reducedMotion.matches) running.forEach((_, element) => cancelAnimation(element))
    }

    // Result sections can arrive after their route has already opened.
    const observer = new MutationObserver(records => {
      const added = []
      for (const { addedNodes } of records) {
        for (const node of addedNodes) {
          if (!(node instanceof HTMLElement)) continue
          if (node.matches(targetSelector)) added.push(node)
          added.push(...node.querySelectorAll(targetSelector))
        }
      }
      if (added.length) animate(added)
    })

    const startupObserver = startupLoader && new MutationObserver(() => {
      if (startupLoader.isConnected) return
      startupObserver.disconnect()
      animate(root.querySelectorAll(targetSelector))
    })
    if (startupLoader?.parentElement) startupObserver.observe(startupLoader.parentElement, { childList: true })
    animate(root.querySelectorAll(targetSelector))
    observer.observe(root, { childList: true, subtree: true })
    root.addEventListener('focusin', finishFocusedGroup)
    reducedMotion.addEventListener('change', respectMotionChange)

    return () => {
      startupObserver?.disconnect()
      observer.disconnect()
      root.removeEventListener('focusin', finishFocusedGroup)
      reducedMotion.removeEventListener('change', respectMotionChange)
      running.forEach((_, element) => cancelAnimation(element))
    }
  }, [pathname])
}
