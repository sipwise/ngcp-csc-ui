/**
 * jsdom resolves vue-i18n and @intlify/* to their ESM browser builds, which jest
 * does not transform: use the CommonJS builds instead.
 *
 * @jest-environment-options {"customExportConditions": ["node", "require"]}
 */

jest.mock('quasar', () => ({
    Quasar: { lang: { set: jest.fn() } }
}))

jest.mock('src/storage', () => ({
    getSession: jest.fn(() => null),
    setSession: jest.fn()
}))

// Imitates Vuex 4 which implements store.watch() with Vue's watch()
jest.mock('src/boot/store', () => {
    const { watch } = jest.requireActual('vue')
    return {
        store: {
            watch: jest.fn((getter, callback) => watch(getter, callback)),
            dispatch: jest.fn()
        }
    }
})

// src/i18n imports the boot file through the "boot/" alias, which jest does not map
jest.mock('boot/i18n', () => jest.requireActual('src/boot/i18n'), { virtual: true })

import i18nBoot, { i18n } from 'src/boot/i18n'
import { store } from 'src/boot/store'
import { setLanguage } from 'src/i18n'
import { nextTick } from 'vue'

describe('boot/i18n', () => {
    beforeAll(async () => {
        await i18nBoot({ app: { use: jest.fn() } })
    })

    beforeEach(async () => {
        await setLanguage('en-US')
        await nextTick()
        store.dispatch.mockClear()
    })

    it('reloads the language related data when the language changes', async () => {
        await setLanguage('de')
        await nextTick()

        expect(i18n.global.locale).toBe('de')
        expect(store.dispatch).toHaveBeenCalledTimes(1)
        expect(store.dispatch).toHaveBeenCalledWith('reloadLanguageRelatedData')
    })

    it('reloads again on every following language change', async () => {
        await setLanguage('de')
        await nextTick()
        await setLanguage('it')
        await nextTick()

        expect(store.dispatch).toHaveBeenCalledTimes(2)
    })

    it('does not reload when the language stays the same', async () => {
        await setLanguage('en-US')
        await nextTick()

        expect(store.dispatch).not.toHaveBeenCalled()
    })
})
