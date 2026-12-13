const courseCalendar = (() => {
    const cities = {oslo: "Oslo", bergen: "Bergen"};
    const initial = {
        year: 2027,
        courses: {
            oslo: { start: "2027-04-26", deadline: "2027-03-25", hotel: "Clarion Hotel The Hub", address: "Biskop Gunnerus gate 3", fee: 4700, packages: 2690 },
            bergen: { start: "2027-11-25", deadline: "2027-10-15", hotel: "Clarion Hotel Admiral", address: "C. Sundts gate 9", fee: 4700, packages: 1780 }
        }
    };

    function format(iso, offset = 0, withDay = false) {
        const date = new Date(iso + "T12:00:00Z");
        date.setUTCDate(date.getUTCDate() + offset);
        return date.toLocaleDateString("nb-NO", {
            timeZone: "UTC", day: "numeric", month: "long",
            ...(withDay ? { weekday: "long" } : { year: "numeric" })
        });
    }

    function describe(courses) {
        const result = {};
        for (const [key, value] of Object.entries(courses || {})) {
            const date = new Date(value.start + "T12:00:00Z");
            const end = new Date(date.getTime() + 86400000);
            const startText = date.getUTCMonth() === end.getUTCMonth()
                ? date.getUTCDate() + "."
                : date.toLocaleDateString("nb-NO", {day: "numeric", month: "long", timeZone: "UTC"});
            result[key] = {...value, city: cities[key], dates: startText + "–" + format(value.start, 1)};
        }
        return result;
    }
    return { initial, cities, format, describe };
})();
