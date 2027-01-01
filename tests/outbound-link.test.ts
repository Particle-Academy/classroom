import assert from 'node:assert/strict';
import { test } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LessonView } from '../src/components/LessonView';
import { CertificateView } from '../src/components/CertificateView';

const lesson = { id: 1, course_id: 1, module_id: null, slug: 'example', title: 'Example',
    content_type: 'video', content: null, sort_order: 0, estimated_minutes: null };
const certificate = { id: 1, issued_at: '2027-01-01T00:00:00Z', verification_code: 'EXAMPLE' };

for (const url of ['javascript:void(0)', 'data:text/plain,example', 'mailto:example@example.com',
    'tel:123', 'ftp://example.com/file', 'blob:https://example.com/example']) {
    test(`a refused video never links a non-HTTP address: ${url}`, () => {
        const html = renderToStaticMarkup(createElement(LessonView, { lesson: { ...lesson, video_url: url } }));
        assert.doesNotMatch(html, /<iframe\b|<a\b/);
        assert.match(html, /video cannot be shown here/);
    });
    test(`a certificate never links a non-HTTP PDF address: ${url}`, () => {
        const html = renderToStaticMarkup(createElement(CertificateView, { certificate, pdfUrl: url }));
        assert.doesNotMatch(html, /<a\b/);
        assert.match(html, /Download PDF/);
    });
}

for (const url of ['https://video.example.com/file', 'http://video.example.com/file', '/certificates/example/pdf']) {
    test(`an HTTP address or relative HTTP path remains linked: ${url}`, () => {
        const html = renderToStaticMarkup(createElement(CertificateView, { certificate, pdfUrl: url }));
        assert.match(html, /<a\b/);
        assert.ok(html.includes(`href="${url}"`));
    });
}
