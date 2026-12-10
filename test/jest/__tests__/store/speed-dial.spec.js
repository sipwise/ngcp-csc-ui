jest.mock('boot/i18n', () => ({ i18n: { global: { t: (key) => key } } }), { virtual: true })
jest.mock('src/api/speed-dial', () => ({}))

import { RequestState } from 'src/store/common'
import speedDialModule from 'src/store/speed-dial'

describe('speed-dial store', () => {
    it('speedDialSucceeded stores the assigned slots', () => {
        const state = {
            assignedSlots: [],
            speedDialLoadingError: 'previous error'
        }
        const slots = [
            { destination: 'sip:111111@192.168.178.23', slot: '*1' },
            { destination: 'sip:333333@192.168.178.23', slot: '*3' }
        ]
        speedDialModule.mutations.speedDialSucceeded(state, slots)
        expect(state.assignedSlots).toEqual(slots)
        expect(state.speedDialLoadingState).toBe(RequestState.succeeded)
        expect(state.speedDialLoadingError).toBeNull()
    })
})
