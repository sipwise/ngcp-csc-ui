import { isToday, isWithinLastWeek, isYesterday } from 'src/helpers/date-helper'

describe('date helper', () => {
    const today = new Date('2000-01-01 00:00:00')

    it('isYesterday is true only for the day before today', () => {
        expect(isYesterday(new Date('1999-12-31 00:00:00'), today)).toBe(true)
        expect(isYesterday(new Date('1999-12-31 14:00:00'), today)).toBe(true)
        expect(isYesterday(new Date('1999-12-31 23:59:59'), today)).toBe(true)

        expect(isYesterday(new Date('1999-12-30 00:00:00'), today)).toBe(false)
        expect(isYesterday(today, today)).toBe(false)
        expect(isYesterday(new Date('2000-01-02 00:00:00'), today)).toBe(false)
    })

    it('isToday is true only for today', () => {
        expect(isToday(today, today)).toBe(true)
        expect(isToday(new Date('2000-01-01 00:00:00'), today)).toBe(true)
        expect(isToday(new Date('2000-01-01 14:00:00'), today)).toBe(true)
        expect(isToday(new Date('2000-01-01 23:59:59'), today)).toBe(true)

        expect(isToday(new Date('1999-12-30 00:00:00'), today)).toBe(false)
        expect(isToday(new Date('1999-12-31 00:00:00'), today)).toBe(false)
        expect(isToday(new Date('2000-01-02 00:00:00'), today)).toBe(false)
        expect(isToday(new Date('2000-01-03 00:00:00'), today)).toBe(false)
    })

    it('isWithinLastWeek is true for the six days before today', () => {
        const withinLastWeek = [
            '1999-12-31 00:00:00',
            '1999-12-30 00:00:00',
            '1999-12-29 00:00:00',
            '1999-12-28 00:00:00',
            '1999-12-27 00:00:00',
            '1999-12-26 00:00:00'
        ]
        withinLastWeek.forEach((day) => {
            expect(isWithinLastWeek(new Date(day), today)).toBe(true)
        })

        const notWithinLastWeek = [
            '2000-01-01 00:00:00',
            '1999-12-25 00:00:00',
            '1999-12-24 00:00:00',
            '1999-12-23 00:00:00'
        ]
        notWithinLastWeek.forEach((day) => {
            expect(isWithinLastWeek(new Date(day), today)).toBe(false)
        })
    })
})
