# Hangugo

A static, account-free prototype of event-first student matching in Seoul. Call it a night out, not a swipe app.

Serve this folder from any static host, including GitHub Pages. Locally: `python -m http.server 8080`; visit http://localhost:8080. Tests: `node --test model.test.mjs`.

- Browse Seoul plans by interest; choose whether you are an exchange or local student.
- A balanced group has two exchange and two local students. Depending on availability, joining shows a match, a group still forming, or a waitlist.
- In a full group, confirm attendance, try a simulated check-in and opt in to meeting again. No contact details are shared, and no bookings or real matches are made.
- Events, groups and attendance state use fixed demo data; the Seoul Light DDP card links to the city's actual festival listing. No live ingestion. Local browser storage retains the demo selection only.

Design references: [Bumble For Friends Plans](https://bumble.com/bff/join-plans), [Timeleft’s group events](https://timeleft.com/how-it-works/), [Meetup waitlists](https://help.meetup.com/hc/en-us/articles/41229648295181-How-to-Join-an-Event-Waitlist-on-Meetup), and [Hinge prompts](https://help.hinge.co/hc/en-us/articles/36311352171539-How-do-I-edit-my-Prompts).

## Language

Switch between English and Korean in the top bar. Use `?lang=en` or `?lang=ko` to share a specific language. The switch keeps the current plan and the preference is stored in the browser.
