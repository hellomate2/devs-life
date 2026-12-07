// All site data lives here. To add a site, add one object to SITES.
// section: "classes" or "banking". group: the course or topic heading it sits under.
// Order in this array is the order on the page.

window.EXAMS = [
  { name: "ECON 2 final", when: "2026-12-15T15:00:00-08:00", label: "Tue Dec 15, 3:00 PM", url: "https://hellomate2.github.io/econ2-final/" },
  { name: "MATH 16A final", when: "2026-12-17T11:30:00-08:00", label: "Thu Dec 17, 11:30 AM", url: "https://hellomate2.github.io/math16a-final/" }
];

window.SITES = [
  {
    section: "classes", group: "ECON 2",
    title: "ECON 2 Final", tag: "Final, Dec 15",
    url: "https://hellomate2.github.io/econ2-final/",
    blurb: "Everything for the final, built from the Fall 2026 slides, lectures, problem sets and last year's final. Seven topic units, a study plan, and what Edwards said in the last class.",
    links: [
      { label: "Cheat sheet PDF", url: "https://hellomate2.github.io/econ2-final/ECON2-final-cheat-sheet.pdf" },
      { label: "Practice finals", url: "https://hellomate2.github.io/econ2-final/finals.html" },
      { label: "Fall 2025 final", url: "https://hellomate2.github.io/econ2-final/final-f25.html" },
      { label: "Keynesian cross", url: "https://hellomate2.github.io/econ2-final/1-short-run.html" },
      { label: "Trade", url: "https://hellomate2.github.io/econ2-final/2-trade.html" },
      { label: "Multiple choice", url: "https://hellomate2.github.io/econ2-final/mc.html" }
    ]
  },
  {
    section: "classes", group: "ECON 2",
    title: "Econ 2 Master Packet",
    url: "https://hellomate2.github.io/econ2-packet/",
    blurb: "The whole course in 28 units, built from the lecture decks and both past exams. Each unit teaches the idea, draws the graph, then makes you do it.",
    links: [
      { label: "The Keynesian Cross", url: "https://hellomate2.github.io/econ2-packet/u20.html" },
      { label: "The Graph Vault", url: "https://hellomate2.github.io/econ2-packet/u25.html" },
      { label: "The Final, Worked", url: "https://hellomate2.github.io/econ2-packet/u27.html" },
      { label: "Cheat Sheet Blueprint", url: "https://hellomate2.github.io/econ2-packet/u28.html" }
    ]
  },
  {
    section: "classes", group: "ECON 2",
    title: "ECON 2 Midterm",
    url: "https://hellomate2.github.io/econ2-midterm/",
    blurb: "The micro half of the course: eleven units, three practice midterms with full keys, and flashcards. Use it for the micro questions on the final.",
    links: [
      { label: "Flashcards", url: "https://hellomate2.github.io/econ2-midterm/flashcards.html" },
      { label: "Cheat sheet", url: "https://hellomate2.github.io/econ2-midterm/cheatsheet.html" },
      { label: "Practice midterm A", url: "https://hellomate2.github.io/econ2-midterm/12-mock-1.html" }
    ]
  },
  {
    section: "classes", group: "MATH 16A",
    title: "Math 16A Final", tag: "Final, Dec 17",
    url: "https://hellomate2.github.io/math16a-final/",
    blurb: "The cumulative final review for Thursday, December 17.",
    links: []
  },
  {
    section: "classes", group: "MATH 16A",
    title: "Math 16A Midterm 2",
    url: "https://hellomate2.github.io/math16a-mt2/",
    blurb: "Sections 4.1 to 6.6, one unit per section. Problems climb to exam level and every one has a full worked solution. The professor's two exams are solved too.",
    links: [
      { label: "Cheat sheet PDF", url: "https://hellomate2.github.io/math16a-mt2/Math16A-MT2-cheat-sheet.pdf" },
      { label: "The professor's two exams", url: "https://hellomate2.github.io/math16a-mt2/u14.html" },
      { label: "Mock midterm A", url: "https://hellomate2.github.io/math16a-mt2/u15.html" },
      { label: "Everything to memorize", url: "https://hellomate2.github.io/math16a-mt2/u18.html" }
    ]
  },
  {
    section: "banking", group: "Technicals",
    title: "Banker",
    url: "https://hellomate2.github.io/banker/",
    blurb: "Investment banking technicals from zero to Superday. Nine modules, 55 lessons, 144 interview questions and six live sandboxes.",
    links: [
      { label: "Cheat sheet", url: "https://hellomate2.github.io/banker/#/cheatsheet" },
      { label: "Sandbox lab", url: "https://hellomate2.github.io/banker/#/lab" },
      { label: "Accounting", url: "https://hellomate2.github.io/banker/#/accounting" },
      { label: "DCF and WACC", url: "https://hellomate2.github.io/banker/#/dcf" },
      { label: "LBOs", url: "https://hellomate2.github.io/banker/#/lbo" },
      { label: "Superday playbook", url: "https://hellomate2.github.io/banker/#/superday" },
      { label: "Resource library", url: "https://hellomate2.github.io/banker/#/library" }
    ]
  },
  {
    section: "banking", group: "Recruiting",
    title: "Spring Rush 2027",
    url: "https://hellomate2.github.io/spring-rush-2027/",
    blurb: "The plan for spring 2027 finance rush, laid out week by week. What to do today, drills, a case writer, and markets and deals to know.",
    links: [
      { label: "Today", url: "https://hellomate2.github.io/spring-rush-2027/#today" },
      { label: "The plan", url: "https://hellomate2.github.io/spring-rush-2027/#plan" },
      { label: "Drill", url: "https://hellomate2.github.io/spring-rush-2027/#drill" },
      { label: "Case writer", url: "https://hellomate2.github.io/spring-rush-2027/#case" },
      { label: "Markets and deals", url: "https://hellomate2.github.io/spring-rush-2027/#markets" }
    ]
  }
];
