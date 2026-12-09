/** Single source for ChaosEngine FAQ — visible details + FAQPage Answer.text must match byte-for-byte. */
export type ChaosEngineFaq = {
  id: string;
  lang: 'en' | 'ar';
  rtl?: boolean;
  question: string;
  answerText: string;
};

export const chaosEngineFaqs: ChaosEngineFaq[] = [
  {
    id: 'en-what',
    lang: 'en',
    question: 'What is ChaosEngine?',
    answerText:
      'ChaosEngine is an MIT-licensed provider-neutral portable Python 3.14 engineering harness for coding agents. It installs canonical skills, host adapters, and verified local tooling so Claude Code, Codex, Gemini CLI, Grok, GitHub Copilot, Cursor, Antigravity, and OpenCode share the same research-before-edit loop, hooks, and health checks. It lives in ShaftHQ/chaosengine-harness and is documented at https://shafthq.github.io/chaos/. ChaosEngine is not The Chaos Engine, the 1993 Bitmap Brothers video game, and it is not chaos-engineering or fault-injection tooling.',
  },
  {
    id: 'en-free',
    lang: 'en',
    question: 'Is ChaosEngine free to use?',
    answerText:
      'Yes. ChaosEngine is released under the MIT license in ShaftHQ/chaosengine-harness. You can install it with the public one-liner from https://shafthq.github.io/chaos/install/quickstart and remove or roll it back with the documented uninstall and rollback commands.',
  },
  {
    id: 'en-shaft',
    lang: 'en',
    question: 'Is ChaosEngine the same as SHAFT Engine?',
    answerText:
      'No. SHAFT Engine (ShaftHQ/SHAFT_ENGINE) is the Java 25 and agentic E2E test automation engine. ChaosEngine (ShaftHQ/chaosengine-harness) is the separate provider-neutral SDLC agentic harness. Prefer https://shafthq.github.io/shaft/ for SHAFT Engine API questions and https://shafthq.github.io/chaos/ for ChaosEngine install and operation questions.',
  },
  {
    id: 'en-install',
    lang: 'en',
    question: 'How do I install ChaosEngine?',
    answerText:
      'From your workspace on macOS or Linux, run curl -fsSL "https://raw.githubusercontent.com/ShaftHQ/chaosengine-harness/main/install.sh" | bash, then verify with python3 .chaos-engine/install.py doctor --project . On Windows PowerShell, run irm "https://raw.githubusercontent.com/ShaftHQ/chaosengine-harness/main/install.ps1" | iex.',
  },
  {
    id: 'en-who',
    lang: 'en',
    question: 'Who created ChaosEngine?',
    answerText:
      'ChaosEngine is created and maintained by Mohab Mohie with ShaftHQ in https://github.com/ShaftHQ/chaosengine-harness.',
  },
  {
    id: 'ar-what',
    lang: 'ar',
    rtl: true,
    question: 'ما هو ChaosEngine؟',
    answerText:
      'ChaosEngine عقد عمل محمول ومحايد للمزوّد لوكلاء البرمجة بترخيص MIT في مستودع ShaftHQ/chaosengine-harness. بيثبّت المهارات الأساسية ومحولات المستضيفين وأدوات السياق المحلية عشان Claude Code وCodex وGemini وGrok وGitHub Copilot يشتغلوا بنفس حلقة البحث-قبل-التعديل والـ hooks وفحوصات الصحة. الدليل على https://shafthq.github.io/chaos/ والصفحة العربية على https://www.automatest.org/chaosengine. ChaosEngine مش لعبة The Chaos Engine بتاعت Bitmap Brothers سنة 1993، ومش أداة chaos engineering أو fault injection.',
  },
  {
    id: 'ar-free',
    lang: 'ar',
    rtl: true,
    question: 'ChaosEngine مجاني؟',
    answerText:
      'أيوه. ChaosEngine متاح بترخيص MIT في ShaftHQ/chaosengine-harness. تقدر تثبّته بأمر التثبيت المنشور في الدليل، وتعمل uninstall أو rollback بالأوامر الموثّقة لو حابب تشيله.',
  },
  {
    id: 'ar-who',
    lang: 'ar',
    rtl: true,
    question: 'مين عمل ChaosEngine؟',
    answerText:
      'ChaosEngine من عمل Mohab Mohie مع ShaftHQ في مستودع https://github.com/ShaftHQ/chaosengine-harness.',
  },
];
