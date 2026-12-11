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

jest.mock('src/boot/store', () => ({
    store: { watch: jest.fn(), dispatch: jest.fn() }
}))

// src/i18n imports the boot file through the "boot/" alias, which jest does not map
jest.mock('boot/i18n', () => jest.requireActual('src/boot/i18n'), { virtual: true })

import { mount } from '@vue/test-utils'
import { i18n } from 'src/boot/i18n'
import CscSelectionLanguageMobile from 'src/components/CscSelectionLanguageMobile'
import { setLanguage } from 'src/i18n'
import { nextTick } from 'vue'

function mountComponent () {
    return mount(CscSelectionLanguageMobile, {
        global: {
            plugins: [i18n],
            stubs: {
                QList: { template: '<div><slot /></div>' },
                QExpansionItem: {
                    props: ['label'],
                    template: '<div><span class="label">{{ label }}</span><slot /></div>'
                },
                QItem: { template: '<div><slot /></div>' },
                QItemSection: { template: '<div><slot /></div>' },
                QItemLabel: { template: '<div><slot /></div>' }
            },
            directives: {
                ClosePopup: {}
            }
        }
    })
}

describe('CscSelectionLanguageMobile', () => {
    beforeEach(async () => {
        await setLanguage('en-US')
    })

    it('shows the current language in the label', () => {
        const wrapper = mountComponent()

        expect(wrapper.find('.label').text()).toBe('Language (English)')
    })

    it('updates the label after switching the language', async () => {
        const wrapper = mountComponent()

        await setLanguage('it')
        await nextTick()

        expect(wrapper.find('.label').text()).toBe('Lingua (Italiano)')
    })
})
