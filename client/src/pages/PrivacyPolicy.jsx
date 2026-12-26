import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiDatabase, FiLock, FiShield } from 'react-icons/fi';
import logoImg from '../assets/logo.png';

const informationTypes = [
  {
    title: 'Account and profile information',
    detail: 'When you create an account, we process information such as your name and email address. If you use password sign-in, your password is stored as a bcrypt hash, not as plain text. If you sign in with Google, we receive account details Google provides, such as your Google ID, name, email, and profile image. You may also provide profile details such as phone, college, study preferences, and career interests.',
  },
  {
    title: 'Learning activity and content',
    detail: 'We process selected learning domains, progress, completed topics, assessment results, notes, code you submit, related execution results, and feedback you choose to send. Signed-in AI chat messages may be stored in your chat history; you can clear that history using the available chat controls.',
  },
  {
    title: 'Browser storage and basic usage records',
    detail: 'The site stores a sign-in token and preferences in browser storage, and may use session storage for temporary interface settings. For offline practice, this browser stores questions and account-specific attempts, bookmarks and pending changes in IndexedDB. These remain after sign-out and synchronize when you reconnect with the same account. Use Offline Storage in Settings to clear local practice before sharing a device. A random browser identifier and a basic guest/viewer category may be recorded to count platform visits. Our hosting and infrastructure providers may also produce technical logs needed to operate and protect the service.',
  },
];

const PrivacyPolicy = () => {
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="studio-public min-h-screen flex flex-col font-sans text-gray-800">
      <nav className="px-6 py-4 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between w-full">
          <Link to="/" className="flex items-center gap-2 group outline-none">
            <img src={logoImg} alt="" className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shadow-md shrink-0 object-cover" />
            <span className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">CareerForge</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-extrabold text-gray-600 hover:text-[var(--brand-green)] transition-all">
            <FiArrowLeft aria-hidden="true" strokeWidth={2.5} /> Back to Home
          </Link>
        </div>
      </nav>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 w-full">
        <header className="text-center mb-12">
          <p className="inline-flex px-4 py-2 rounded-full bg-blue-50 text-blue-700 font-black text-xs mb-5 uppercase tracking-wider border border-blue-100">Trust and privacy</p>
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 leading-tight tracking-tight mb-4">Privacy Policy</h1>
          <p className="text-gray-500 text-sm font-bold">Last updated: November 28, 2026</p>
        </header>

        <div className="space-y-8 bg-white rounded-3xl p-8 sm:p-12 border-2 border-gray-100 shadow-[var(--shadow-soft)]">
          <section>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 mb-3 flex items-center gap-2">
              <FiShield className="text-[var(--primary)]" aria-hidden="true" /> About this policy
            </h2>
            <p className="text-gray-600 font-semibold text-sm leading-relaxed">
              This policy describes how CareerForge handles information when you browse or use its learning platform. It covers account and learning data, browser storage, and service providers that help deliver features. Please do not enter passwords, API keys, or other sensitive information into lessons, code, or AI chats.
            </p>
          </section>

          <hr className="border-gray-100" />

          <section>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 mb-4 flex items-center gap-2">
              <FiDatabase className="text-[var(--brand-orange)]" aria-hidden="true" /> Information we process
            </h2>
            <div className="space-y-4">
              {informationTypes.map(({ title, detail }) => (
                <article key={title} className="p-4 bg-[#F8FAFC] rounded-2xl border border-gray-100">
                  <h3 className="font-black text-gray-950 text-sm mb-1">{title}</h3>
                  <p className="text-xs text-gray-600 font-semibold leading-relaxed">{detail}</p>
                </article>
              ))}
            </div>
          </section>

          <hr className="border-gray-100" />

          <section>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 mb-3">Why we use it</h2>
            <ul className="list-disc pl-6 space-y-2 text-sm font-semibold text-gray-600 leading-relaxed">
              <li>To create and secure accounts, authenticate users, and provide requested platform features.</li>
              <li>To save learning progress, show results, and provide code execution and AI-assisted features.</li>
              <li>To maintain, troubleshoot, and protect the service, prevent misuse, and respond to support requests.</li>
              <li>To meet legal obligations and protect the rights, safety, and security of users and the service.</li>
            </ul>
          </section>

          <hr className="border-gray-100" />

          <section>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 mb-3">When information is shared</h2>
            <p className="text-gray-600 font-semibold text-sm leading-relaxed">
              We do not sell personal information or use it for targeted advertising. We may share information with providers that support the service: hosting and database providers; Google when you choose Google sign-in; the configured AI provider when you request AI assistance; and the configured code-execution provider when you run code. In those cases, only information needed for the requested feature should be sent. We may also disclose information when required by law or when reasonably necessary to protect users, the service, or others.
            </p>
            <p className="text-gray-600 font-semibold text-sm leading-relaxed mt-3">
              Code and AI features can send your submitted source code, input, prompts, and relevant learning context to those providers. Provider processing is also subject to that provider’s terms and privacy practices. Depending on the provider and service configuration, information may be processed in a country other than yours.
            </p>
          </section>

          <hr className="border-gray-100" />

          <section>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 mb-3 flex items-center gap-2">
              <FiLock className="text-blue-500" aria-hidden="true" /> Storage, security, and retention
            </h2>
            <p className="text-gray-600 font-semibold text-sm leading-relaxed">
              Account and learning information is stored on the service’s systems. Passwords are hashed before storage; browser sign-in tokens are kept in browser storage. We use reasonable safeguards, but no internet service or storage method can be guaranteed completely secure.
            </p>
            <p className="text-gray-600 font-semibold text-sm leading-relaxed mt-3">
              We keep information while it is needed to provide the service and for legitimate operational, security, and legal purposes. Retention periods may differ by information type and provider. Clearing browser storage removes local data such as your sign-in token, but does not delete information already stored with your account.
            </p>
          </section>

          <hr className="border-gray-100" />

          <section>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 mb-3">Your choices and requests</h2>
            <p className="text-gray-600 font-semibold text-sm leading-relaxed">
              You can update some profile details through the platform and clear AI chat history using its chat controls. You may also ask us to access, correct, or delete account information by emailing either address below. We may need to verify your identity before acting and may retain information where required or permitted by law. Your privacy rights depend on the law that applies where you live.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 mb-3">Children’s privacy</h2>
            <p className="text-gray-600 font-semibold text-sm leading-relaxed">
              If local law requires parental or guardian consent for a person to use the Service or provide personal information, that consent must be obtained before use. A parent or guardian who believes a child has provided information without required consent may contact us to request its review or deletion.
            </p>
          </section>

          <section className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
            <h2 className="font-black text-blue-900 text-base mb-2">Privacy questions or data requests</h2>
            <p className="text-sm text-blue-700 font-bold leading-relaxed">
              Email <a href="mailto:omshivhare666@gmail.com" className="underline font-black">omshivhare666@gmail.com</a> or{' '}
              <a href="mailto:whorhythm@gmail.com" className="underline font-black">whorhythm@gmail.com</a>. Please do not include passwords, tokens, or other secrets in your message.
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-[#1E293B] text-white py-12 px-6 mt-16 border-t border-slate-800">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="" className="w-8 h-8 rounded-lg object-cover" />
            <span className="text-lg font-black tracking-tight">CareerForge</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-6 text-gray-400 font-bold text-sm">
            <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/careers" className="hover:text-white transition-colors">Careers</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
