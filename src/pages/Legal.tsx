// Two pages anyone can open without signing in; the Play Store listing links to both.
//   /privacy          the privacy policy
//   /delete-account   how to delete an account; signed-in people can do it right there
import type { ReactNode } from 'react';
import { APP_NAME, MAKER_NAME } from '../config';
import { useSession } from '../lib/session';
import { DeleteAccountCard } from '../components/DeleteAccount';

const MAIL = 'connect@sagartechsolutions.in';
const CALL = '+91 98812 14707';
const Contact = () => <p>{MAKER_NAME}, Nashik, Maharashtra, India. Email <a className="underline" href={`mailto:${MAIL}`}>{MAIL}</a> or call {CALL}.</p>;

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-8 text-sm leading-relaxed text-slate-700 [&_h2]:pt-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-slate-900 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
      <a className="text-xs underline" href="/">{APP_NAME}</a>
      <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
      {children}
    </main>
  );
}

export function PrivacyPage() {
  return (
    <Page title={`${APP_NAME}: privacy policy`}>
      <p>{APP_NAME} is a private office app made by {MAKER_NAME}. It is not a government app and does not speak for any government or party. This page says what the app and website keep, why, and how to remove it. Last changed: 22 December 2026.</p>
      <h2>What is kept</h2>
      <ul>
        <li>Your account: name, mobile number, email, password (stored only as a one-way hash), language and photo if you add one.</li>
        <li>What your office enters: citizens and their issues, visitors, works, letters, papers and photos, contacts, tasks, events, accounts and team members. If your office writes them down, this can hold addresses, dates of birth, blood groups and party work.</li>
        <li>What a citizen sends through an office's public complaint link: name, mobile number and the problem. It goes to that office.</li>
        <li>Tijori entries, locked on your phone with your PIN. We cannot read them.</li>
        <li>Plan payments: amount, date and receipt number. Razorpay handles the payment; we never get your card or UPI PIN.</li>
        <li>Records needed for safety, such as sign-in sessions, wrong password tries and an activity log for the office.</li>
        <li>AI answers you report with "Report", with your note, so that we can look into them.</li>
      </ul>
      <h2>What the app asks your phone for</h2>
      <ul>
        <li>Microphone: only while you speak instead of typing. Your phone's own speech service turns it into text; when it cannot, the sound is sent to our server for that one request.</li>
        <li>Camera and files: only when you scan, take a photo or choose a file. Text on scanned papers is read on the phone.</li>
        <li>Contacts: only the one person you pick.</li>
        <li>Notifications: for reminders you can switch off.</li>
      </ul>
      <p>Lists you opened and entries made without network are kept on your phone, so that the app works offline. The lists go when you log out; the entries stay until they upload. Removing the app removes both.</p>
      <h2>Who else handles data</h2>
      <ul>
        <li>Cloudflare: hosting, database and files, and counts of page visits and loading times without your name.</li>
        <li>AI helper, only when you tap it: the text, picture or sound you chose goes to Cloudflare's AI service or to Anthropic to make the answer.</li>
        <li>Meta (WhatsApp) and Message Central (SMS): your mobile number, to send sign-in codes.</li>
        <li>Razorpay: plan payments made on the website.</li>
      </ul>
      <p>We do not sell data, show ads or use it for advertising. Each office sees only its own records. Everything travels encrypted between your phone, our server and these services.</p>
      <h2>How long it is kept</h2>
      <p>As long as the account or office exists. Plan payment receipts are kept after that for as long as tax law asks, without your name on them in our records.</p>
      <h2>Your choices</h2>
      <p>You can see and correct your details in Settings, and <a className="underline" href="/delete-account">delete your account</a> at any time. If an office holds a record about you, ask that office, or write to us and we will pass it on.</p>
      <h2>Children</h2>
      <p>{APP_NAME} is made for elected representatives and their office staff aged 18 or more.</p>
      <h2>Contact and complaints</h2>
      <Contact />
    </Page>
  );
}

export function DeleteAccountPage() {
  const { me } = useSession();
  return (
    <Page title={`Delete your ${APP_NAME} account`}>
      {me?.user ? <DeleteAccountCard /> : <>
        <p>In the app or on this website:</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li><a className="underline" href="/">Log in</a>, then come back to this page or open Settings, My profile.</li>
          <li>Press "Delete my account" and confirm that it is you.</li>
        </ol>
        <p>Cannot log in? Write to us from your email, or call from your registered mobile number, and we will delete it after checking that it is you.</p>
      </>}
      <h2>What is deleted</h2>
      <p>Your name, mobile number, email, photo, password and Tijori, at once. If no other leader is in your office, the office goes too, with all its records and files.</p>
      <h2>What stays</h2>
      <p>Records you added in an office that goes on belong to that office. Plan payment receipts are kept for as long as tax law asks.</p>
      <h2>Contact</h2>
      <Contact />
    </Page>
  );
}
