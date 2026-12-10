import numberFormat, { normalizeDestination } from 'src/filters/number-format'

describe('numberFormat', () => {
    it('returns the user part of a sip uri', () => {
        expect(numberFormat('sip:43993004@sipwise.com')).toBe('43993004')
        expect(numberFormat('sip:a43993004@sipwise.com')).toBe('a43993004')
    })
})

describe('normalizeDestination', () => {
    it('names the call forward destination', () => {
        expect(normalizeDestination('sip:vmu@voicebox.local')).toBe('Voicebox')
        expect(normalizeDestination('sip:@fax2mail.local')).toBe('Fax2Mail')
        expect(normalizeDestination('sip:@managersecretary.local')).toBe('Manager Secretary')
        expect(normalizeDestination('sip:app@app.local')).toBe('App')
        expect(normalizeDestination('sip:custom-hours@app.local')).toBe('Custom Announcement')
        expect(normalizeDestination('sip:@conference.local')).toBe('Conference')
        expect(normalizeDestination('sip:43993004@sipwise.com')).toBe('43993004')
    })
})
