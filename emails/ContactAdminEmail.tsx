import * as React from 'react';

export interface ContactAdminEmailProps {
  referenceNo?: string;
  name: string;
  email: string;
  phone: string;
  purpose?: string;
  subject?: string;
  preferredLanguage: 'en' | 'mr';
  message: string;
  submittedAt: string;
  consentEventId?: string;
}

export function ContactAdminEmail({
  referenceNo,
  name,
  email,
  phone,
  purpose,
  subject,
  preferredLanguage,
  message,
  submittedAt,
  consentEventId,
}: ContactAdminEmailProps) {
  const languageLabel = preferredLanguage === 'mr' ? 'Marathi (mr)' : 'English (en)';
  const statedPurpose = (purpose || subject || '').trim() || 'General Website Enquiry';
  const headingTitle = referenceNo
    ? `New Website Enquiry — ${referenceNo}`
    : 'New Website Enquiry';

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>{`${headingTitle} · Shirsath & Associates`}</title>
      </head>
      <body
        style={{
          margin: 0,
          padding: '24px 16px',
          backgroundColor: '#F7F3EA',
          color: '#171717',
          fontFamily: 'Georgia, "Times New Roman", serif',
        }}
      >
        <table
          role="presentation"
          width="100%"
          cellPadding={0}
          cellSpacing={0}
          style={{
            maxWidth: '620px',
            margin: '0 auto',
            backgroundColor: '#FFFFFF',
            border: '1px solid #D8D1C4',
          }}
        >
          <tbody>
            <tr>
              <td
                style={{
                  backgroundColor: '#171717',
                  color: '#F7F3EA',
                  padding: '24px 28px',
                  borderBottom: '2px solid #B08D57',
                }}
              >
                <div
                  style={{
                    fontFamily: 'Arial, sans-serif',
                    fontSize: '11px',
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: '#B08D57',
                    marginBottom: '6px',
                  }}
                >
                  Shirsath &amp; Associates · Official Enquiry Record
                </div>
                <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 500 }}>
                  {headingTitle}
                </h1>
              </td>
            </tr>
            <tr>
              <td style={{ padding: '28px' }}>
                <table
                  role="presentation"
                  width="100%"
                  cellPadding={0}
                  cellSpacing={0}
                  style={{
                    fontFamily: 'Arial, sans-serif',
                    fontSize: '14px',
                    lineHeight: '1.6',
                    borderCollapse: 'collapse',
                  }}
                >
                  <tbody>
                    {referenceNo ? (
                      <tr>
                        <td style={{ padding: '8px 0', color: '#6F6A62', width: '175px', verticalAlign: 'top' }}>
                          Reference
                        </td>
                        <td style={{ padding: '8px 0', fontWeight: 600 }}>{referenceNo}</td>
                      </tr>
                    ) : null}
                    <tr>
                      <td style={{ padding: '8px 0', color: '#6F6A62', width: '175px', verticalAlign: 'top' }}>
                        Submission Date / Time
                      </td>
                      <td style={{ padding: '8px 0' }}>{submittedAt}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px 0', color: '#6F6A62', verticalAlign: 'top' }}>
                        Purpose
                      </td>
                      <td style={{ padding: '8px 0', fontWeight: 600 }}>{statedPurpose}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px 0', color: '#6F6A62', verticalAlign: 'top' }}>
                        Visitor Name
                      </td>
                      <td style={{ padding: '8px 0', fontWeight: 600 }}>{name}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px 0', color: '#6F6A62', verticalAlign: 'top' }}>
                        Email
                      </td>
                      <td style={{ padding: '8px 0' }}>{email}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px 0', color: '#6F6A62', verticalAlign: 'top' }}>
                        Mobile
                      </td>
                      <td style={{ padding: '8px 0' }}>{phone}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px 0', color: '#6F6A62', verticalAlign: 'top' }}>
                        Language
                      </td>
                      <td style={{ padding: '8px 0' }}>{languageLabel}</td>
                    </tr>
                    {consentEventId ? (
                      <tr>
                        <td style={{ padding: '8px 0', color: '#6F6A62', verticalAlign: 'top' }}>
                          Consent Evidence Ref
                        </td>
                        <td style={{ padding: '8px 0', fontFamily: 'monospace', fontSize: '12px' }}>
                          {consentEventId}
                        </td>
                      </tr>
                    ) : null}
                    <tr>
                      <td
                        colSpan={2}
                        style={{
                          paddingTop: '16px',
                          borderTop: '1px solid #E5DFD2',
                          color: '#6F6A62',
                          fontSize: '12px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.14em',
                        }}
                      >
                        Enquiry Message
                      </td>
                    </tr>
                    <tr>
                      <td
                        colSpan={2}
                        style={{
                          paddingTop: '8px',
                          whiteSpace: 'pre-wrap',
                          color: '#171717',
                        }}
                      >
                        {message}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}
