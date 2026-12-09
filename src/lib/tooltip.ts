// Delegated top-layer app tooltip (popover="manual") driven by data-tip and optional data-tip-kbd attributes.

let initialized = false

export function initTooltips(): void {
	if (initialized || typeof document === 'undefined') return
	initialized = true

	const tip = document.createElement('div')
	tip.className = 'app-tooltip'
	tip.setAttribute('role', 'tooltip')
	tip.setAttribute('popover', 'manual')

	const textEl = document.createElement('span')
	const kbdEl = document.createElement('span')
	kbdEl.className = 'app-tooltip-kbd'
	tip.append(textEl, kbdEl)

	let owner: HTMLElement | null = null

	function show(anchor: HTMLElement) {
		const text = anchor.getAttribute('data-tip')
		if (!text) {
			hide()
			return
		}
		const kbd = anchor.getAttribute('data-tip-kbd') ?? ''
		owner = anchor
		textEl.textContent = text
		kbdEl.textContent = kbd
		kbdEl.hidden = !kbd

		if (!tip.isConnected) document.body.append(tip)
		if (!tip.matches(':popover-open')) tip.showPopover()

		const a = anchor.getBoundingClientRect()
		const t = tip.getBoundingClientRect()
		const left = Math.min(Math.max(8, a.left + a.width / 2 - t.width / 2), window.innerWidth - t.width - 8)
		const belowTop = a.bottom + 6
		const aboveTop = a.top - t.height - 6
		const top = belowTop + t.height <= window.innerHeight - 8 || aboveTop < 8 ? belowTop : aboveTop
		tip.style.left = `${Math.round(left)}px`
		tip.style.top = `${Math.round(top)}px`
	}

	function hide() {
		if (owner && tip.matches(':popover-open')) tip.hidePopover()
		owner = null
	}

	function findTipTarget(node: EventTarget | null): HTMLElement | null {
		if (!(node instanceof Element)) return null
		return node.closest<HTMLElement>('[data-tip]')
	}

	document.addEventListener('pointerover', (e) => {
		if (e.pointerType !== 'mouse') return
		const el = findTipTarget(e.target)
		if (!el) {
			if (owner) hide()
			return
		}
		if (el !== owner) show(el)
	})

	document.addEventListener('pointerout', (e) => {
		if (e.pointerType !== 'mouse' || !owner) return
		const next = findTipTarget(e.relatedTarget)
		if (next !== owner) hide()
	})

	document.addEventListener('focusin', (e) => {
		const el = findTipTarget(e.target)
		if (el && el.matches(':focus-visible')) show(el)
		else if (owner) hide()
	})

	document.addEventListener('focusout', () => hide())
	document.addEventListener(
		'keydown',
		(e) => {
			if (e.key === 'Escape' && owner) hide()
		},
		true,
	)
	window.addEventListener('scroll', hide, true)
	window.addEventListener('blur', hide)
	window.addEventListener('resize', hide)
	window.addEventListener(
		'pointerdown',
		(e) => {
			if (!owner) return
			if (e.pointerType === 'mouse' || !owner.contains(e.target as Node)) hide()
		},
		true,
	)
}
