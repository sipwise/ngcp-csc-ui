import { customMacAddress, userInfo } from 'src/helpers/validation'

describe('userInfo', () => {
    it('accepts a phone number with country code', () => {
        expect(userInfo('+439988776655')).toBe(true)
    })

    it('accepts a phone number with a parameter', () => {
        expect(userInfo('+358-555-1234567;postd=pp22')).toBe(true)
    })

    it('accepts a subscriber username', () => {
        expect(userInfo('alice')).toBe(true)
    })

    it('rejects invalid userinfo characters', () => {
        expect(userInfo('al)<e')).toBe(false)
    })
})

describe('customMacAddress', () => {
    it('accepts a mac address separated by colons', () => {
        expect(customMacAddress('13:14:5f:cD:42:5f')).toBe(true)
    })

    it('accepts a mac address separated by hyphens', () => {
        expect(customMacAddress('13-14-5f-cD-42-5f')).toBe(true)
    })

    it('accepts a mac address without separators', () => {
        expect(customMacAddress('13145fcD425f')).toBe(true)
    })

    it('rejects a mac address with mixed separators', () => {
        expect(customMacAddress('13:14:5f:cD:42-5f')).toBe(false)
    })

    it('rejects an invalid mac address', () => {
        expect(customMacAddress('k183p1r23411')).toBe(false)
    })
})
