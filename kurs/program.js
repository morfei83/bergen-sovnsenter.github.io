(() => {
    "use strict";
    const closed = document.querySelector("#closed");
    const buttons = document.querySelectorAll("[data-city]");
    const calendar = "https://bergen-sovnsenter-kurs.oystein-vedaa.workers.dev/kurs/api/kurs";
    async function load() {
        try {
            const response=await fetch(calendar,{credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000)});
            if(!response.ok) throw new Error();
            configure(await response.json());
        } catch {
            buttons.forEach(button=>button.hidden=true);
            closed.textContent = "Vi får ikke hentet påmeldingsstatus. Last inn siden på nytt eller kontakt oss nedenfor.";
            closed.hidden=false;
        }
    }
    load();
    window.addEventListener("pageshow",event=>{if(event.persisted) load();});
    function configure(season) {
        const activeYear=season.year;
        const enrollmentOpen=season.open===true;
        document.querySelector(".category").textContent = "Kurs for leger og psykologer · " + activeYear;
        const courses = courseCalendar.describe(season.courses);
        const dates = document.querySelectorAll("#program details > p:first-of-type");
        for (let i = 0; i < 2; i++) {
            dates[i].hidden = !season.courses;
            if (!season.courses) continue;
            const days = Object.values(courses).map(course =>
                courseCalendar.format(course.start, i, true) + " i " + course.city);
            const text = days.join(" eller ");
            dates[i].textContent = text[0].toUpperCase() + text.slice(1);
        }
        const rate = document.querySelector("#rate");
        rate.textContent = courses.bergen?.offer?.notice || "";
        rate.hidden = !rate.textContent;
        document.querySelector("#kurssteder").hidden = !season.courses;
        document.querySelector(".terms").hidden = !season.courses;
        closed.hidden = Boolean(season.courses) && enrollmentOpen;
        closed.textContent = "Påmeldingen har ikke åpnet ennå.";
        if (!season.courses) {
            closed.textContent = "Kursdatoene for " + activeYear + " er ikke publisert ennå.";
            return;
        }
        const today = season.today;
        const money = value => value.toLocaleString("nb-NO") + " kr";
        for (const button of buttons) {
            const card = button.closest("article");
            const course = courses[card.id];
            card.querySelector(".date strong").textContent = course.dates;
            card.querySelector(".place span").firstChild.textContent = course.hotel;
            card.querySelector(".place small").textContent = course.address;
            const provisional = course.offer?.provisional;
            const basis = provisional ? " (sats til og med 30. juni " + activeYear + ")" : "";
            card.querySelector(".fee strong").textContent = (provisional ? "Foreløpig " : "") + money(course.fee + course.packages);
            card.querySelector(".fee small").textContent = "Kursavgift " + money(course.fee) + basis + " + dagpakker " + money(course.packages);
            const finished = today > course.start;
            button.hidden = !enrollmentOpen || Boolean(finished);
            card.querySelector(":scope > small").textContent = finished
                ? "Påmeldingen er avsluttet" : "Meld deg helst på før " + courseCalendar.format(course.deadline);
        }
    }

})();
