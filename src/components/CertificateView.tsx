import { isHttpAddress } from './http-address';
import { Button, Card, Heading, Text } from '@particle-academy/react-fancy';
import type { Certificate } from '../types';

export interface CertificateViewProps {
    certificate: Certificate;
    pdfUrl: string;
    recipientName?: string;
    programTitle?: string;
    /** BCP 47 locale for the issue date. Defaults to `en`, so server and client agree. */
    locale?: string;
    /** IANA zone for the issue date. Defaults to `UTC`, so a certificate shows one date to everyone. */
    timeZone?: string;
}

function issueDate(iso: string, locale: string, timeZone: string): string {
    const date = new Date(iso);

    return Number.isNaN(date.getTime()) ? iso : new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone }).format(date);
}

export function CertificateView({
    certificate,
    pdfUrl,
    recipientName,
    programTitle,
    locale = 'en',
    timeZone = 'UTC',
}: CertificateViewProps) {
    return (
        <Card
            variant="outlined"
            padding="none"
            className="!rounded-xl !border-[color:var(--fancy-border,var(--color-zinc-200))] !bg-white !shadow-sm overflow-hidden"
        >
            <div
                className="text-center p-8 sm:p-12 bg-[color:var(--fancy-surface,#fdfaf3)] m-3 rounded-lg"
                style={{ border: '8px double var(--fancy-border,#b08d57)' }}
            >
                <Text
                    size="sm"
                    weight="semibold"
                    className="uppercase tracking-[0.4em] !text-[color:var(--fancy-text-muted,#8a6d3b)]"
                >
                    Certificate of Completion
                </Text>
                <Heading
                    as="h1"
                    size="2xl"
                    weight="bold"
                    className="mt-4 !text-[color:var(--fancy-text,#2f2517)] !text-3xl sm:!text-4xl"
                >
                    {programTitle ?? 'Course Completion'}
                </Heading>
                <Text className="mt-6 !text-[color:var(--fancy-text-soft,#5b4a33)]">This is to certify that</Text>
                <Heading
                    as="h2"
                    size="xl"
                    weight="bold"
                    className="!mt-3 !text-[color:var(--fancy-text,#2f2517)]"
                    style={{ fontStyle: 'italic' }}
                >
                    {recipientName ?? 'Learner'}
                </Heading>
                <Text className="mt-3 !text-[color:var(--fancy-text-soft,#5b4a33)]">
                    has successfully completed the program.
                </Text>
                <Text size="sm" color="muted" className="!mt-6">
                    Issued {issueDate(certificate.issued_at, locale, timeZone)} · Verification{' '}
                    <span className="font-mono">{certificate.verification_code}</span>
                </Text>
            </div>
            <div className="px-6 py-4 border-t border-secondary-200 bg-secondary-50/50 flex justify-center gap-3">
                <Button
                    href={isHttpAddress(pdfUrl) ? pdfUrl : undefined}
                    disabled={!isHttpAddress(pdfUrl)}
                    className="!bg-brand hover:!bg-primary-600 !text-white !font-semibold !px-6 !py-2.5 !rounded-md !shadow-sm"
                >
                    Download PDF
                </Button>
            </div>
        </Card>
    );
}
