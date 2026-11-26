import * as React from 'react';

export interface ContactAcknowledgementEmailProps {
  name: string;
  preferredLanguage: 'en' | 'mr';
}

export function ContactAcknowledgementEmail({
  name,
  preferredLanguage,
}: ContactAcknowledgementEmailProps) {
  const isMarathi = preferredLanguage === 'mr';

  return (
    <html lang={isMarathi ? 'mr-IN' : 'en-IN'}>
      <head>
        <meta charSet="utf-8" />
        <title>
          {isMarathi
            ? 'संपर्क पोचपावती — शिरसाठ अँड अ‍ॅडव्होकेट्स'
            : 'Enquiry Acknowledgement — Shirsath & Advocates'}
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
                    ? 'शिरसाठ अँड अ‍ॅडव्होकेट्स · धुळे, महाराष्ट्र'
                    : 'Shirsath & Advocates · Dhule, Maharashtra'}
                </div>
                <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 500 }}>
                  {isMarathi ? 'संपर्क पोचपावती' : 'Enquiry Acknowledgement'}
                </h1>
              </td>
            </tr>
            <tr>
              <td
                style={{
                  padding: '28px',
                  fontFamily: 'Arial, sans-serif',
                  fontSize: '15px',
                  lineHeight: '1.7',
                  color: '#171717',
                }}
              >
                {isMarathi ? (
                  <>
                    <p style={{ marginTop: 0 }}>नमस्कार {name},</p>
                    <p>
                      शिरसाठ अँड अ‍ॅडव्होकेट्सशी संपर्क साधल्याबद्दल धन्यवाद. आपला संदेश प्राप्त झाला आहे.
                    </p>
                    <p style={{ color: '#6F6A62', fontSize: '13px' }}>
                      कृपया नोंद घ्यावी की ही केवळ स्वयंचलित पोचपावती आहे. वेबसाइटद्वारे संपर्क साधल्याने वकील-पक्षकार संबंध प्रस्थापित होत नाही.
                    </p>
                    <p style={{ marginBottom: 0 }}>
                      आपला नम्र,
                      <br />
                      शिरसाठ अँड अ‍ॅडव्होकेट्स
                      <br />
                      अ‍ॅड. चंदन डी. शिरसाठ · धुळे, महाराष्ट्र
                    </p>
                  </>
                ) : (
                  <>
                    <p style={{ marginTop: 0 }}>Dear {name},</p>
                    <p>
                      Thank you for contacting Shirsath &amp; Advocates. Your message has been received.
                    </p>
                    <p style={{ color: '#6F6A62', fontSize: '13px' }}>
                      Please note that this is an automated acknowledgement. Submitting an enquiry through this website does not create an advocate-client relationship or constitute legal advice.
                    </p>
                    <p style={{ marginBottom: 0 }}>
                      Regards,
                      <br />
                      Shirsath &amp; Advocates
                      <br />
                      Adv. Chandan D. Shirsath · Dhule, Maharashtra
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
