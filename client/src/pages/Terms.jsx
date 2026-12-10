import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import logoImg from '../assets/logo.png';

const terms = [
  {
    title: '1. Using CareerForge',
    paragraphs: [
      'These Terms of Service (“Terms”) apply to your access to and use of the CareerForge website, applications, learning materials, and related features (the “Service”). By accessing or using the Service, you agree to these Terms. If you do not agree, do not use the Service.',
      'You must be legally able to agree to these Terms where you live. If you are not old enough to agree on your own, you may use the Service only with the permission and supervision of a parent or legal guardian where required by law.',
    ],
  },
  {
    title: '2. Accounts and security',
    paragraphs: [
      'Some features require an account. Provide accurate information, keep your sign-in details secure, and tell us promptly if you believe someone has accessed your account without permission. You are responsible for activity carried out through your account, except where applicable law says otherwise.',
      'You may request account assistance or deletion by contacting us at either address listed below. We may ask for information reasonably needed to verify your request.',
    ],
  },
  {
    title: '3. Learning tools, code execution, and AI',
    paragraphs: [
      'CareerForge provides educational materials and tools, which may include roadmaps, lessons, practice exercises, code execution, progress tracking, and AI-generated responses. Features may change, be unavailable, or contain errors.',
      'Core learning features are currently offered without a fee. If any feature requires payment, its price and applicable conditions will be shown before you choose to purchase it.',
      'Learning content and AI responses are provided for general educational purposes. AI output may be inaccurate, incomplete, or out of date; review and test it independently. The Service does not provide professional advice, guarantee learning outcomes, or guarantee a job, interview, certification, or other result.',
      'When you run or submit code, it may be sent to a configured third-party code execution provider to compile or run it. Do not include passwords, API keys, personal information, confidential material, or code you are not authorized to share. See the Privacy Policy for more information about third-party processing.',
    ],
  },
  {
    title: '4. Your content',
    paragraphs: [
      'You retain ownership of content you submit, such as code, notes, and messages, to the extent you hold those rights. You give CareerForge a limited, non-exclusive, worldwide, royalty-free permission to host, store, reproduce, and process that content only as reasonably necessary to operate, secure, and provide the features you use, including code execution and AI assistance.',
      'You are responsible for having the rights and permissions needed to submit your content. Do not submit content that violates another person’s rights or applicable law.',
    ],
  },
  {
    title: '5. Acceptable use',
    paragraphs: [
      'Use the Service lawfully and do not disrupt or compromise it. You must not attempt to gain unauthorized access, bypass security controls, interfere with other users, upload malicious code, misuse automated access, or use the Service to infringe rights or break the law.',
    ],
  },
  {
    title: '6. CareerForge materials and third parties',
    paragraphs: [
      'The Service, including its software, branding, and materials supplied by CareerForge, is owned by CareerForge or its licensors and is protected by applicable intellectual-property laws. These Terms do not transfer ownership to you. You may use the Service for personal learning as intended by its features.',
      'The Service may rely on third-party providers, including sign-in, AI, and code execution services, and may link to external websites. Their services are subject to their own terms and privacy practices. CareerForge does not control external services.',
    ],
  },
  {
    title: '7. Availability and changes',
    paragraphs: [
      'We may update, suspend, or discontinue parts of the Service for operational, security, or product reasons. We will make reasonable efforts to give notice of material changes where appropriate. We may suspend access when reasonably necessary to protect the Service, users, or the public, or to address a breach of these Terms.',
    ],
  },
  {
    title: '8. Disclaimers and liability',
    paragraphs: [
      'To the extent permitted by law, the Service is provided “as is” and “as available,” without promises that it will be uninterrupted, error-free, secure, or suitable for every purpose. Nothing in these Terms removes rights or remedies that cannot lawfully be excluded or limited.',
      'To the extent permitted by law, CareerForge is not liable for indirect, incidental, special, consequential, or punitive loss, or for loss of profits, opportunities, or data arising from use of the Service. This does not exclude liability that cannot lawfully be excluded.',
    ],
  },
  {
    title: '9. Privacy and changes to these Terms',
    paragraphs: [
      'Our Privacy Policy explains how information is handled. We may revise these Terms by publishing an updated version on this page and changing the date below. Where required, we will provide additional notice. Continued use after an update takes effect means acceptance only to the extent permitted by law.',
    ],
  },
];

export default function Terms() {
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
          <p className="inline-flex px-4 py-2 rounded-full bg-blue-50 text-blue-700 font-black text-xs mb-5 uppercase tracking-wider border border-blue-100">Terms of use</p>
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 leading-tight tracking-tight mb-4">Terms of Service</h1>
          <p className="text-gray-500 text-sm font-bold">Last updated: November 28, 2026</p>
        </header>

        <div className="space-y-8 bg-white rounded-3xl p-8 sm:p-12 border-2 border-gray-100 shadow-[var(--shadow-soft)]">
          {terms.map(({ title, paragraphs }) => (
            <section key={title}>
              <h2 className="text-xl sm:text-2xl font-black text-gray-950 mb-3">{title}</h2>
              {paragraphs.map(paragraph => (
                <p key={paragraph} className="text-gray-600 font-semibold text-sm leading-relaxed mb-3 last:mb-0">{paragraph}</p>
              ))}
            </section>
          ))}
          <section className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
            <h2 className="font-black text-blue-900 text-base mb-2">Questions or requests</h2>
            <p className="text-sm text-blue-700 font-bold leading-relaxed">
              Contact us at <a className="underline" href="mailto:omshivhare666@gmail.com">omshivhare666@gmail.com</a> or{' '}
              <a className="underline" href="mailto:whorhythm@gmail.com">whorhythm@gmail.com</a>.
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-[#1E293B] text-white py-8 px-6 mt-12 border-t border-slate-800">
        <nav aria-label="Legal and support" className="max-w-5xl mx-auto flex flex-wrap justify-center gap-6 text-gray-300 font-bold text-sm">
          <Link to="/about" className="hover:text-white">About Us</Link>
          <Link to="/terms" className="hover:text-white">Terms of Service</Link>
          <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
          <Link to="/contact" className="hover:text-white">Contact</Link>
        </nav>
      </footer>
    </div>
  );
}
