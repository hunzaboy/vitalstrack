const APP_VERSION = "1.0.0";

// Where the APK is hosted. The file is too big to live in this repo's
// deploy bundle (see README), so it's attached to a GitHub Release instead —
// permanent, free, no size concerns. Update this to the new release's asset
// URL each time you cut a new build.
const APK_URL =
  "https://github.com/hunzaboy/sugartrack/releases/download/v1.0.0/sugartrack.apk";
const GITHUB_URL = "https://github.com/hunzaboy/sugartrack";

const SCREENSHOTS = [
  { file: "01-log-readings.png", label: "Log readings in seconds" },
  { file: "02-daily-trends.png", label: "See daily trends clearly" },
  { file: "03-every-reading.png", label: "Explore every reading" },
  { file: "04-history.png", label: "Keep history organized" },
  { file: "05-save-reports.png", label: "Save reports to your phone" },
  { file: "06-private-offline.png", label: "Private, offline, yours" },
];

export default function Home() {
  return (
    <main>
      <div className="card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.png" alt="VitalsTrack" className="icon" />
        <h1>VitalsTrack</h1>
        <p className="tagline">
          A simple Android logbook for blood sugar and blood pressure.{" "}
          <strong>Free. No account. No internet.</strong> Everything stays
          on the phone.
        </p>

        <ul className="pills">
          <li>Free</li>
          <li>Works offline</li>
          <li>No cloud</li>
          <li>No servers</li>
        </ul>

        <a className="download-btn" href={APK_URL} download>
          Download for Android
        </a>
        <p className="meta">Version {APP_VERSION} · Production build</p>
        <a className="github-link" href={GITHUB_URL}>
          View on GitHub
        </a>

        <div className="section screenshots">
          <h2>See it in action</h2>
          <div className="screenshot-strip">
            {SCREENSHOTS.map(({ file, label }) => (
              <a key={file} href={`/screenshots/${file}`} target="_blank">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/screenshots/${file}`} alt={label} />
              </a>
            ))}
          </div>
        </div>

        <div className="section">
          <h2>Why it exists</h2>
          <p>
            I built this so I wouldn&apos;t have to keep filling in paper
            forms and notebooks while tracking health readings for someone
            close to me. Anyone in the same situation can use it.
          </p>
        </div>

        <div className="section">
          <h2>Why on-device</h2>
          <p>
            Health numbers are personal. VitalsTrack does not talk to a
            server, does not require a login, and does not send readings
            anywhere. The database lives on the phone. If the phone is
            offline, the app still works.
          </p>
          <p>
            There is no cloud backup unless you make one yourself. Use
            Export for Doctor (PDF) or Backup in settings to save a copy to a
            folder on the phone.
          </p>
        </div>

        <div className="section">
          <h2>What it does</h2>
          <ul>
            <li>
              Log blood sugar with time, context (fasting, before/after meal,
              bedtime, or random), an optional note, and an optional meal
              photo
            </li>
            <li>
              Log blood pressure with systolic and diastolic values, time, and
              an optional note
            </li>
            <li>See separate blood sugar and blood pressure cards on Home</li>
            <li>Filter History by Sugar or BP and browse trends</li>
            <li>Log medications and A1C results</li>
            <li>Set a daily reminder so a reading doesn&apos;t get skipped</li>
            <li>Export separate blood sugar or blood pressure PDF reports</li>
          </ul>
          <p>Units can be mg/dL or mmol/L. Target high/low is yours to set.</p>
        </div>

        <div className="section">
          <h2>How to install</h2>
          <ol>
            <li>Tap the download button above on your Android phone.</li>
            <li>
              Open the downloaded file. If prompted, allow installs from this
              source (Settings → “Install unknown apps”).
            </li>
            <li>Tap Install, then open VitalsTrack once it&apos;s done.</li>
          </ol>
        </div>

        <div className="section">
          <h2>Support this work</h2>
          <p>
            VitalsTrack is the first of several planned apps for health and
            lifestyle tracking — all offline, all on-device, and built around
            problems people actually face. No accounts, no cloud, and no
            subscriptions.
          </p>
          <p>
            If this project is useful to you, starring the repository on
            GitHub is a simple way to show support. It also helps make the
            case for building more tools in the same spirit.
          </p>
          <a className="star-btn" href={GITHUB_URL}>
            Star on GitHub
          </a>
        </div>

        <p className="disclaimer">
          VitalsTrack is a logbook, not a glucose meter or blood pressure
          monitor, and not medical advice. Readings come from your own devices. Talk to a doctor about
          what the numbers mean.
        </p>
        <p className="footer-links">
          <a href="/privacy">Privacy Policy</a>
        </p>
      </div>
    </main>
  );
}
