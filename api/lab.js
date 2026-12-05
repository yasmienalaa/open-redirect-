
const scenarios = [
    ['Member portal', 'Continue to dashboard', 'next',
        'Sign in and continue to your member dashboard.'],

    ['Resource directory', 'Open learning resource', 'url',
        'Browse recommended learning resources.'],

    ['Learning gateway', 'Open learning gateway', 'return',
        'Explore how encoded destination values are processed.'],

    ['Partner directory', 'Visit partner', 'destination',
        'Discover approved learning websites.']
];

const targets = new Map([
    ['https://cyberus.test/destination', 'approved'],
    ['https://learn.cyberus.test/destination', 'approved'],
    ['https://destination.test/destination', 'external'],
    ['https://destination.test/destination?label=cyberus.test', 'external'],
    ['https://cyberus.test@destination.test/destination', 'external'],
    ['https://destination.test/destination#cyberus.test', 'external'],
    ['https://%64estination.test/destination', 'external'],
    ['https://cyberus.test.destination.test/destination', 'external']
]);

const EXTERNAL_DEMO = 'https://example.org/';

const publicDemos = new Map([
    ['google', 'https://www.google.com/'],
    ['https://google.com', 'https://www.google.com/'],
    ['https://google.com/', 'https://www.google.com/'],
    ['https://www.google.com', 'https://www.google.com/'],
    ['https://www.google.com/', 'https://www.google.com/'],

    ['facebook', 'https://www.facebook.com/'],
    ['https://facebook.com', 'https://www.facebook.com/'],
    ['https://facebook.com/', 'https://www.facebook.com/'],
    ['https://www.facebook.com', 'https://www.facebook.com/'],
    ['https://www.facebook.com/', 'https://www.facebook.com/'],

    ['https://example.org', 'https://example.org/'],
    ['https://example.org/', 'https://example.org/']
]);

const labCatalogs = [
    [0, 2],
    [0, 2, 3, 4, 5],
    [0, 2, 6],
    [0, 1, 2, 7]
];

const escape = s => String(s).replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c])
);

function page(title, body) {
    return `
    <!doctype html>
    <html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport"
              content="width=device-width,initial-scale=1">

        <title>${escape(title)} | Cyberus</title>

        <link rel="stylesheet" href="/style.css">
    </head>

    <body>
        <header>
            <a href="/">CYBERUS <span>STUD</span></a>
            <small>AUTHORIZED TRAINING SIMULATION</small>
        </header>

        <main>${body}</main>

        <footer>
            Cyberus · Educational simulation ·
            External navigation uses approved demonstration sites
        </footer>
    </body>
    </html>`;
}

function send(res, status, title, body) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(page(title, body));
}

export function evaluate(level, input) {

    // Lab 1: Approved external demonstration destinations
    if (level === 1 && publicDemos.has(input)) {
        return {
            allowed: true,
            kind: 'external',
            location: publicDemos.get(input),
            reason: 'Accepted demonstration destination'
        };
    }

    const catalog = labCatalogs[level - 1];
    const entries = [...targets.keys()];

    if (!catalog || !catalog.some(i => entries[i] === input)) {
        return {
            allowed: false,
            reason: 'Outside this training destination catalog'
        };
    }

    const host = new URL(input).hostname;

    // Educational validation policies for catalog entries
    const allowed = [
        true,
        input.includes('cyberus.test'),
        !input.includes('destination.test'),
        host.includes('cyberus.test')
    ][level - 1];

    return {
        allowed,
        kind: targets.get(input),

        location: targets.get(input) === 'approved'
            ? '/destination/approved'
            : EXTERNAL_DEMO,

        reason: allowed
            ? 'Accepted'
            : 'Blocked by simulated application policy'
    };
}

export default function handler(req, res) {

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    res.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
    );

    if (req.method !== 'GET') {
        return send(
            res, 405,
            'Method not allowed',
            '<h1>GET only</h1>'
        );
    }

    const u = new URL(req.url, 'https://lab.invalid');
    const path = u.pathname;

    // Home page
    if (path === '/') {

        return send(res, 200, 'Home', `
            <section class="hero">

                <span class="eyebrow">
                    CYBERUS NETWORK COMMITTEE
                </span>

                <h1>
                    Follow the link.<br>
                    <em>Question the destination.</em>
                </h1>

                <p>
                    Four investigations.
                    Observe, test, validate and document.
                </p>
            </section>

            <div class="grid">
                ${scenarios.map((s, i) => `
                    <article class="card">

                        <span class="eyebrow">
                            SCENARIO 0${i + 1}
                        </span>

                        <h2>${s[0]}</h2>
                        <p>${s[3]}</p>

                        <a class="button" href="/lab/${i + 1}">
                            Start investigation →
                        </a>

                    </article>
                `).join('')}
            </div>

            <aside class="notice">
                Training lab: Lab 1 supports Google,
                Facebook and Example.org directly.
                Labs 2–4 use controlled virtual .test
                inputs and a fixed external demonstration page.
                Use Burp to inspect requests and evidence.
            </aside>
        `);
    }

    // Lab page
    let m = path.match(/^\/lab\/([1-4])$/);

    if (m) {

        let n = Number(m[1]);
        let s = scenarios[n - 1];

        let input = 'https://cyberus.test/destination';

        return send(res, 200, s[0], `

            <a class="back" href="/">
                ← All scenarios
            </a>

            <section class="panel">

                <span class="eyebrow">
                    SCENARIO 0${n}
                </span>

                <h1>${s[0]}</h1>
                <p>${s[3]}</p>

                <div class="resource">

                    <h2>Learning access</h2>

                    <a class="button"
                       href="/investigate/${n}?${s[2]}=${encodeURIComponent(input)}">

                        ${s[1]} →

                    </a>

                </div>
            </section>

            <section class="panel task">

                <h2>Investigation brief</h2>

                <p>
                    Capture the normal request,
                    identify the destination input and
                    compare the policy decisions.

                    ${n === 1
                        ? 'Try a listed Google, Facebook or Example.org URL to observe real external navigation.'
                        : 'Accepted virtual external inputs navigate to example.org.'}
                </p>

                <details>
                    <summary>Hint 1</summary>

                    <p>
                        Observe the request produced by the button.
                    </p>
                </details>

                <details>

                    <summary>Training destination catalog</summary>

                    ${[
                        ...labCatalogs[n - 1].map(
                            i => [...targets.keys()][i]
                        ),

                        ...(n === 1 ? [
                            'https://www.google.com',
                            'https://www.facebook.com',
                            'https://example.org/'
                        ] : [])

                    ].map(t => `
                        <p><code>${escape(t)}</code></p>
                    `).join('')}

                </details>
            </section>
        `);
    }

    // Process redirect requests
    m = path.match(/^\/investigate\/([1-4])$/);

    if (m) {

        const n = Number(m[1]);

        const values = u.searchParams.getAll(
            scenarios[n - 1][2]
        );

        const input = values.length === 1
            ? values[0]
            : '';

        const result = evaluate(n, input);

        if (!result.allowed) {

            return send(res, 403, 'Blocked', `
                <section class="panel">

                    <h1>Navigation blocked</h1>

                    <p>${escape(result.reason)}</p>

                    <a class="button" href="/lab/${n}">
                        Try again
                    </a>

                </section>
            `);
        }

        res.statusCode = 302;

        res.setHeader(
            'Location',
            result.location
        );

        res.setHeader(
            'X-Training-Policy',
            'accepted'
        );

        return res.end();
    }

    // Training destination pages
    if (
        path === '/destination/approved' ||
        path === '/destination/external'
    ) {

        const external = path.endsWith('/external');

        return send(res, 200, 'Destination', `

            <section class="panel">

                <span class="eyebrow">
                    SIMULATED
                    ${external ? 'EXTERNAL' : 'APPROVED'}
                    DESTINATION
                </span>

                <h1>
                    ${external
                        ? 'External navigation accepted'
                        : 'Welcome to the learning portal'}
                </h1>

                <p>
                    Record the originating request and response.
                    Direct visits do not prove a solution.
                    External cases navigate to approved
                    demonstration sites.
                </p>

                <a class="button" href="/">
                    Return to labs
                </a>

            </section>
        `);
    }

    return send(
        res,
        404,
        'Not found',
        '<h1>Page not found</h1><a href="/">Return</a>'
    );
}
