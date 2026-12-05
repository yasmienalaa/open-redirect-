
import { test } from 'node:test';
import assert from 'node:assert/strict';

import handler, { evaluate } from '../api/lab.js';

const safe = 'https://cyberus.test/destination';

const external = 'https://destination.test/destination';

const cases = [
    ['next', external],

    ['url',
     'https://cyberus.test@destination.test/destination'],

    ['return',
     'https://%64estination.test/destination'],

    ['destination',
     'https://cyberus.test.destination.test/destination']
];

function request(url) {

    const headers = {};

    const res = {
        statusCode: 200,
        setHeader: (k, v) => headers[k] = v,
        end: () => {}
    };

    handler({
        url,
        method: 'GET',
        headers: {}
    }, res);

    return {
        status: res.statusCode,
        headers
    };
}

test('Four policy exercises', () => {

    for (let i = 1; i <= 4; i++) {

        assert.equal(
            evaluate(i, safe).allowed,
            true
        );

        assert.equal(
            evaluate(i, cases[i - 1][1]).allowed,
            true
        );

        if (i > 1) {

            assert.equal(
                evaluate(i, external).allowed,
                false
            );
        }
    }

    assert.equal(
        evaluate(2, external + '#cyberus.test').allowed,
        true
    );
});

test('Public access', () => {

    assert.equal(request('/').status, 200);

    for (let i = 1; i <= 4; i++) {
        assert.equal(
            request('/lab/' + i).status,
            200
        );
    }
});

test('Fixed external demonstration destination', () => {

    for (let i = 1; i <= 4; i++) {

        const [param, value] = cases[i - 1];

        const r = request(
            '/investigate/' + i +
            '?' + param + '=' +
            encodeURIComponent(value)
        );

        assert.equal(r.status, 302);

        assert.equal(
            r.headers.Location,
            'https://example.org/'
        );
    }
});

test('Arbitrary destinations blocked', () => {

    for (let i = 1; i <= 4; i++) {

        const param = cases[i - 1][0];

        const invalid = [
            'https://unapproved.example/',
            'https://www.google.com.evil.example/',
            'https://destination.test.evil.example/',
            'https://www.google.com/?next=https://unapproved.example/',
            'https://www.google.com@unapproved.example/'
        ];

        for (const value of invalid) {

            const r = request(
                '/investigate/' + i +
                '?' + param + '=' +
                encodeURIComponent(value)
            );

            assert.equal(r.status, 403);
        }
    }
});

test('Lab 1 public demonstration destinations', () => {

    const inputs = [
        ['google', 'https://www.google.com/'],

        ['https://google.com',
         'https://www.google.com/'],

        ['https://www.google.com/',
         'https://www.google.com/'],

        ['https://facebook.com',
         'https://www.facebook.com/'],

        ['https://example.org/',
         'https://example.org/']
    ];

    for (const [input, expected] of inputs) {

        const r = request(
            '/investigate/1?next=' +
            encodeURIComponent(input)
        );

        assert.equal(r.status, 302);

        assert.equal(
            r.headers.Location,
            expected
        );
    }
});

test('Demonstration inputs respect other lab policies', () => {

    for (let i = 2; i <= 4; i++) {

        const r = request(
            '/investigate/' + i +
            '?' + cases[i - 1][0] + '=' +
            encodeURIComponent('https://www.google.com/')
        );

        assert.equal(r.status, 403);
    }
});
