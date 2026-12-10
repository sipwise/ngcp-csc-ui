// src/validators imports i18n through the "boot/" alias, which jest does not map
jest.mock('boot/i18n', () => ({ i18n: { global: { t: (text) => text } } }), { virtual: true })

import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import CscPbxSettingsAutoAttendant from 'components/pages/PbxSettings/CscPbxSettingsAutoAttendant'
import { eventBus } from 'src/boot/event-bus'
import { createStore } from 'vuex'

// jsdom has no MediaStream, which CscCall and CscMedia use as a prop type
globalThis.MediaStream = class MediaStream {}

enableAutoUnmount(afterEach)

function mountOptions (options = {}) {
    return {
        ...options,
        global: {
            mocks: {
                emitter: eventBus,
                $t: (text) => text,
                $route: { query: {} }
            },
            ...options.global
        }
    }
}

function expectAllListenersRemoved (events) {
    const added = eventBus.$on.mock.calls
    expect(added.map(([event]) => event)).toEqual(events)
    expect(eventBus.$off.mock.calls).toEqual(added)
}

describe('event bus listeners', () => {
    beforeEach(() => {
        jest.spyOn(eventBus, '$on')
        jest.spyOn(eventBus, '$off')
    })

    afterEach(() => {
        jest.restoreAllMocks()
    })

    describe('CscPbxSettingsAutoAttendant', () => {
        function mountSlot () {
            return shallowMount(CscPbxSettingsAutoAttendant, mountOptions({
                props: { personalSlot: { slot: 1, destination: '100' } },
                global: { stubs: { QInput: true, QSlideTransition: true } }
            }))
        }

        it('removes the all-slots-saved listener on unmount', () => {
            mountSlot().unmount()

            expectAllListenersRemoved(['all-slots-saved'])
        })

        it('resets only the slots still mounted when all slots are saved', () => {
            const removedSlot = mountSlot()
            removedSlot.vm.newDestination = 'edited'
            removedSlot.unmount()
            const slot = mountSlot()
            slot.vm.newDestination = 'edited'

            eventBus.$emit('all-slots-saved')

            expect(slot.vm.newDestination).toBe('100')
            expect(removedSlot.vm.newDestination).toBe('edited')
        })
    })

    describe('CscMedia', () => {
        it('removes the resize listeners on unmount', async () => {
            const { default: CscMedia } = await import('components/CscMedia')
            shallowMount(CscMedia, mountOptions({
                global: { stubs: { QSpinnerDots: true } }
            })).unmount()

            expectAllListenersRemoved(['window-resized', 'content-resized', 'orientation-changed'])
        })
    })

    describe('CscCall', () => {
        beforeEach(() => {
            Object.defineProperty(navigator, 'permissions', {
                configurable: true,
                value: { query: jest.fn().mockResolvedValue({ state: 'granted' }) }
            })
        })

        afterEach(() => {
            delete navigator.permissions
        })

        it('removes the resize and start-call listeners on unmount', async () => {
            const { default: CscCall } = await import('components/call/CscCall')
            const store = createStore({
                modules: {
                    user: { namespaced: true, state: { platformInfo: { type: 'sppro' } } }
                }
            })
            shallowMount(CscCall, mountOptions({
                props: { callState: 'input', callNumber: '', numberInput: '' },
                global: {
                    plugins: [store],
                    stubs: { QBtn: true, QIcon: true, QSpinnerRings: true, QTooltip: true }
                }
            })).unmount()

            expectAllListenersRemoved(['window-resized', 'content-resized', 'orientation-changed', 'start-call'])
        })
    })
})
