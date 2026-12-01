import { Fullscreen, type FullscreenParams } from '@alessiofrittoli/web-utils/fullscreen'
import type { Omit } from '@alessiofrittoli/type-utils'
import { useEffect, useMemo, useState } from 'react'

export interface UseFullscreenParams extends Omit<FullscreenParams, 'init' | 'target' | 'fallbackTarget'> {
	/**
	 * The React.RefObject referencing the `HTMLElement` used as primary full-screen target.
	 *
	 */
	target?: React.RefObject<HTMLElement | null>
	/**
	 * The React.RefObject referencing the `HTMLVideoElement` used as fallback as full-screen target
	 * when no `target` is given or current browser/device does not support full-screen mode on `HTMLElement`s.
	 */
	fallbackTarget?: React.RefObject<HTMLVideoElement | null>
}

export interface UseFullscreen {
	/**
	 * The `Fullscreen` instance.
	 *
	 */
	fullscreen: Fullscreen
	/**
	 * Indicates whether full-screen is supported with the given targets.
	 *
	 */
	isSupported: boolean
}

/**
 * Integrate {@link Fullscreen} API.
 *
 * [Fullscreen API Reference](https://github.com/alessiofrittoli/web-utils#fullscreen-class)
 */
export const useFullscreen = (params: UseFullscreenParams = {}): UseFullscreen => {
	const { logLevel, target, fallbackTarget } = params

	const fullscreen = useMemo(() => new Fullscreen({ init: false, logLevel }), [logLevel])

	const [isSupported, setIsSupported] = useState(true)

	useEffect(() => {
		fullscreen.init({
			target: target?.current || undefined,
			fallbackTarget: fallbackTarget?.current || undefined,
		})

		const isSupported = fullscreen.isSupported()

		// eslint-disable-next-line react-hooks/set-state-in-effect
		setIsSupported(isSupported)

		return () => {
			fullscreen.destroy()
		}
	}, [fullscreen, target, fallbackTarget])

	return { fullscreen, isSupported }
}
