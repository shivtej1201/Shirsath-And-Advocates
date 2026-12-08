import * as React from 'react';
import { SITE_CONFIG } from '@/lib/constants';

export interface ContactAcknowledgementEmailProps {
  name: string;
  preferredLanguage: 'en' | 'mr';
  referenceNo?: string;
  purpose?: string;
  submittedAt?: string;
}

export function ContactAcknowledgementEmail({
  name,
  preferredLanguage,
  referenceNo,
  purpose,
  submittedAt,
}: ContactAcknowledgementEmailProps) {
  const isMarathi = preferredLanguage === 'mr';
  const statedPurpose =
    purpose?.trim() ||
    (isMarathi ? 'सामान्य वेबसाइट चौकशी' : 'General Website Enquiry');

  return (
    <html lang={isMarathi ? 'mr-IN' : 'en-IN'}>
      <head>
        <meta charSet="utf-8" />
        <title>
          {isMarathi
            ? 'आपल्या चौकशीची पोचपावती — शिरसाठ अँड असोसिएट्स'
            : 'Acknowledgement of your enquiry — Shirsath & Associates'}
        </title>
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
            maxWidth: '600px',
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
                  {isMarathi
                    ? 'शिरसाठ अँड असोसिएट्स · महाराष्ट्र'
                    : 'Shirsath & Associates · Maharashtra'}
                </div>
                <h1 style={{ margin: 0, fontSize: '21px', fontWeight: 500 }}>
                  {isMarathi
                    ? 'आपल्या चौकशीची पोचपावती'
                    : 'Acknowledgement of Your Enquiry'}
                </h1>
              </td>
            </tr>
            <tr>
              <td
                style={{
                  padding: '28px',
                  fontFamily: 'Arial, sans-serif',
                  fontSize: '14px',
                  lineHeight: '1.7',
                  color: '#171717',
                }}
              >
                {isMarathi ? (
                  <>
                    <p style={{ marginTop: 0 }}>नमस्कार {name},</p>
                    <p>
                      आपली चौकशी यशस्वीरित्या सादर झाली असून ती आमच्या कार्यालयास प्राप्त झाली आहे.
                    </p>
                  </>
                ) : (
                  <>
                    <p style={{ marginTop: 0 }}>Dear {name},</p>
                    <p>
                      Your enquiry has been successfully submitted and has been received by our office.
                    </p>
                  </>
                )}

                <table
                  role="presentation"
                  width="100%"
                  cellPadding={0}
                  cellSpacing={0}
                  style={{
                    marginTop: '16px',
                    marginBottom: '18px',
                    backgroundColor: '#FBF9F4',
                    border: '1px solid #E5DFD2',
                    borderCollapse: 'collapse',
                    fontSize: '13px',
                  }}
                >
                  <tbody>
                    {referenceNo ? (
                      <tr>
                        <td style={{ padding: '10px 14px', color: '#6F6A62', width: '150px', borderBottom: '1px solid #ECE7DC' }}>
                          {isMarathi ? 'संदर्भ क्रमांक' : 'Enquiry Reference'}
                        </td>
                        <td style={{ padding: '10px 14px', fontWeight: 600, borderBottom: '1px solid #ECE7DC' }}>
                          {referenceNo}
                        </td>
                      </tr>
                    ) : null}
                    {submittedAt ? (
                      <tr>
                        <td style={{ padding: '10px 14px', color: '#6F6A62', borderBottom: '1px solid #ECE7DC' }}>
                          {isMarathi ? 'सादर दिनांक व वेळ' : 'Submission Date / Time'}
                        </td>
                        <td style={{ padding: '10px 14px', borderBottom: '1px solid #ECE7DC' }}>
                          {submittedAt}
                        </td>
                      </tr>
                    ) : null}
                    <tr>
                      <td style={{ padding: '10px 14px', color: '#6F6A62' }}>
                        {isMarathi ? 'उद्देश / विषय' : 'Stated Purpose'}
                      </td>
                      <td style={{ padding: '10px 14px' }}>{statedPurpose}</td>
                    </tr>
                  </tbody>
                </table>

                {isMarathi ? (
                  <>
                    <p style={{ marginTop: 0 }}>
                      आवश्यकतेनुसार पुढील समन्वयासाठी कार्यालय आपल्याशी संपर्क साधू शकते. कृपया नोंद घ्यावी की ही केवळ स्वयंचलित पोचपावती आहे; ही चौकशी प्राप्त झाल्यामुळे आपल्या प्रकरणाची तपासणी किंवा कायदेशीर सल्ला दिला गेला आहे असा अर्थ होत नाही, तसेच यामुळे कोणतेही वकील-पक्षकार संबंध किंवा प्रतिनिधित्वाची निश्चिती होत नाही.
                    </p>
                    <p
                      style={{
                        borderTop: '1px solid #E5DFD2',
                        paddingTop: '14px',
                        color: '#6F6A62',
                        fontSize: '13px',
                        marginBottom: 0,
                      }}
                    >
                      <strong>{SITE_CONFIG.siteNameMr}</strong>
                      <br />
                      कार्यालय: {SITE_CONFIG.officeAddressMr}
                      <br />
                      दूरध्वनी: {SITE_CONFIG.officePhoneDisplay} · ईमेल: {SITE_CONFIG.officeEmail}
                      <br />
                      कार्यालयीन वेळ: {SITE_CONFIG.officeHoursMr}
                      <br />
                      कृपया लक्षात घ्या: हा स्वयंचलित ईमेल आहे; यावर थेट उत्तर देऊ नये.
                    </p>
                  </>
                ) : (
                  <>
                    <p style={{ marginTop: 0 }}>
                      Our office may contact you regarding administrative coordination if required. Please note that this is an automated acknowledgement only: it does not constitute legal advice, does not confirm review or acceptance of any matter or representation, and submitting this enquiry does not establish an advocate-client relationship.
                    </p>
                    <p
                      style={{
                        borderTop: '1px solid #E5DFD2',
                        paddingTop: '14px',
                        color: '#6F6A62',
                        fontSize: '13px',
                        marginBottom: 0,
                      }}
                    >
                      <strong>{SITE_CONFIG.siteName}</strong>
                      <br />
                      Office: {SITE_CONFIG.officeAddress}
                      <br />
                      Telephone: {SITE_CONFIG.officePhoneDisplay} · Email: {SITE_CONFIG.officeEmail}
                      <br />
                      Office Hours: {SITE_CONFIG.officeHours}
                      <br />
                      Automated Email Notice: Please do not reply directly to this message.
                    </p>
                  </>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}
