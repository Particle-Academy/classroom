import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LessonView } from '../dist/index.js';

function lesson(video_url) {
    return { id: 1, course_id: 1, module_id: null, slug: 'example', title: 'Example lesson',
        content_type: 'video', content: null, video_url, sort_order: 0, estimated_minutes: null };
}

function render(url, extra = {}) {
    return renderToStaticMarkup(createElement(LessonView, { lesson: lesson(url), ...extra }));
}

for (const host of ['youtube.com', 'www.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com',
    'youtu.be', 'player.vimeo.com', 'vimeo.com', 'fast.wistia.net', 'iframe.mediadelivery.net', 'player.cloudinary.com']) {
    test(`the default allows the main-line provider ${host}`, () => {
        assert.match(render(`https://${host}/example`), /<iframe\b/);
    });
}

for (const url of ['https://video.example.com/example', 'http://youtube.com/example',
    'https://notyoutube.com/example', 'https://youtube.com.example.com/example',
    'https://example.com/youtube.com', 'https://example.com/?host=youtube.com',
    'https://youtube.com@video.example.com/example', '//youtube.com/example', 'not an address']) {
    test(`a refused video has a visible notice instead of an iframe: ${url}`, () => {
        const html = render(url);
        assert.doesNotMatch(html, /<iframe\b/);
        assert.match(html, /role="alert"/);
        assert.match(html, /This lesson.*video cannot be shown here/);
    });
}

test('an allowed frame has the main-line sandbox and referrer policy', () => {
    const html = render('https://player.vimeo.com/example');
    assert.match(html, /sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"/);
    assert.match(html, /referrerPolicy="strict-origin-when-cross-origin"/i);
    assert.match(html, /loading="lazy"/);
});

test('an app can allow its own host including a proper subdomain', () => {
    assert.match(render('https://player.video.example.com/example', { allowedVideoHosts: ['VIDEO.EXAMPLE.COM'] }), /<iframe\b/);
});

test('the host setting replaces the defaults', () => {
    assert.doesNotMatch(render('https://youtube.com/example', { allowedVideoHosts: ['video.example.com'] }), /<iframe\b/);
});

test('an explicitly empty allowlist embeds nothing', () => {
    assert.doesNotMatch(render('https://youtube.com/example', { allowedVideoHosts: [] }), /<iframe\b/);
});

test('a lesson without a video has no frame or blocked notice', () => {
    assert.doesNotMatch(render(null), /<iframe\b|This lesson.*video cannot be shown here/);
});
