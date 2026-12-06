import { useCallback, useEffect, useMemo } from 'react'

/**
 * Listen resize changes on the given target.
 *
 * @param entries An array of `ResizeObserverEntry`.
 * @param observer The current `ResizeObserver` instance.
 */
export type OnTargetResizeHandler = (entries: ResizeObserverEntry[], observer: ResizeObserver) => void

interface ObserveParams {
	/**
	 * The target React Ref to observe.
	 *
	 * By default, previously given target is used.
	 */
	readonly target?: React.RefObject<HTMLElement | null>
	/**
	 * The observe options.
	 *
	 */
	readonly options?: ResizeObserverOptions
}

/**
 * The **`observe()`** method of the ResizeObserver interface starts observing the specified Element or SVGElement.
 *
 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/ResizeObserver/observe)
 */
type ObserveHandler = (params: ObserveParams) => void

interface UnobserveParams {
	/**
	 * The target React Ref to unobserve.
	 *
	 * By default, previously given target is used.
	 */
	readonly target?: React.RefObject<HTMLElement | null>
}

/**
 * The **`unobserve()`** method of the ResizeObserver interface ends the observing of a specified Element or SVGElement.
 *
 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/ResizeObserver/unobserve)
 */
type UnobserveHandler = (params: UnobserveParams) => void

export interface UserResizeObserverParams {
	/**
	 * The target React Ref to observe.
	 *
	 */
	readonly target: React.RefObject<HTMLElement | null>
	/**
	 * The observe options.
	 *
	 */
	readonly options?: ResizeObserverOptions
	/**
	 * Listen resize changes on the given target.
	 *
	 * @param entry The `ResizeObserverEntry`.
	 * @param observer The current `ResizeObserver` instance.
	 */
	readonly onResize: OnTargetResizeHandler
}

export interface UseResizeObserver {
	/**
	 * The **`ResizeObserver`** interface reports changes to the dimensions of an Element's content or border box, or the bounding box of an SVGElement.
	 *
	 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/ResizeObserver)
	 */
	readonly observer?: ResizeObserver
	/**
	 * The **`observe()`** method of the ResizeObserver interface starts observing the specified Element or SVGElement.
	 *
	 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/ResizeObserver/observe)
	 */
	readonly observe: ObserveHandler
	/**
	 * The **`unobserve()`** method of the ResizeObserver interface ends the observing of a specified Element or SVGElement.
	 *
	 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/ResizeObserver/unobserve)
	 */
	readonly unobserve: UnobserveHandler
	/**
	 * The **`disconnect()`** method of the ResizeObserver interface unobserves all observed Element or SVGElement targets.
	 *
	 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/ResizeObserver/disconnect)
	 */
	readonly disconnect: () => void | undefined
}

export const useResizeObserver = (params: UserResizeObserverParams): UseResizeObserver => {
	const { target, options: initialOptions, onResize } = params

	const observer = useMemo(
		() => (typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : undefined),
		[onResize],
	)

	const observe = useCallback<ObserveHandler>(
		({ target: newTarget, options = initialOptions }) => {
			const observeTarget = newTarget || target

			if (!observeTarget.current) {
				return
			}

			observer?.observe(observeTarget.current, options)
		},
		[target, observer, initialOptions],
	)

	const unobserve = useCallback<UnobserveHandler>(
		({ target: newTarget }) => {
			const observeTarget = newTarget || target

			if (!observeTarget.current) {
				return
			}

			observer?.unobserve(observeTarget.current)
		},
		[target, observer],
	)

	const disconnect = useCallback(() => observer?.disconnect(), [observer])

	useEffect(() => {
		if (!target.current || !observer) {
			return
		}

		observer.observe(target.current, initialOptions)

		return () => {
			observer.disconnect()
		}
	}, [observer, target, initialOptions, onResize])

	return { observer, observe, unobserve, disconnect }
}
