/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('RECORDING_CPU_USED', () => {
	const loadConfig = async () => (await import('../../websocket_server/Utilities/ConfigUtility.js')).default
	let warn

	beforeEach(() => {
		vi.resetModules()
		delete process.env.RECORDING_CPU_USED
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
	})

	afterEach(() => {
		delete process.env.RECORDING_CPU_USED
		warn.mockRestore()
	})

	const warnedAboutCpuUsed = () => warn.mock.calls.flat().map(String).some((message) => message.includes('RECORDING_CPU_USED'))

	it('leaves the encoder speed to Puppeteer when it is not set', async () => {
		expect((await loadConfig()).RECORDING_CPU_USED).toBeUndefined()
		expect(warnedAboutCpuUsed()).toBe(false)
	})

	it.each(['', '   '])('treats %j as not set, not as 0', async (value) => {
		process.env.RECORDING_CPU_USED = value

		expect((await loadConfig()).RECORDING_CPU_USED).toBeUndefined()
		expect(warnedAboutCpuUsed()).toBe(false)
	})

	it.each([['0', 0], ['8', 8], ['4', 4]])('accepts %j', async (value, expected) => {
		process.env.RECORDING_CPU_USED = value

		expect((await loadConfig()).RECORDING_CPU_USED).toBe(expected)
		expect(warnedAboutCpuUsed()).toBe(false)
	})

	it.each(['9', '-1', '1.5', 'abc'])('ignores %j with a warning', async (value) => {
		process.env.RECORDING_CPU_USED = value

		expect((await loadConfig()).RECORDING_CPU_USED).toBeUndefined()
		expect(warnedAboutCpuUsed()).toBe(true)
	})
})
