import { LINKS, type Profile } from './profile';

/**
 * The Arabic page, at /ar. Same shape as EN in profile.ts, so leaving
 * something out is a build error. [Square brackets] mark your gaps here too.
 */
export const AR: Profile = {
  lang: 'ar',
  dir: 'rtl',
  title: 'إبراهيم الغندور، تطوير واجهات الويب في الرياض',
  summary:
    'إبراهيم الغندور: تطوير واجهات الويب في الرياض، وتطبيقات Angular وReact بالعربية والإنجليزية.',
  name: ['إبراهيم', 'الغندور'],
  intro: 'أبني واجهات الويب من الرياض: تطبيقات Angular وReact تعمل بالعربية كما تعمل بالإنجليزية.',
  practice: 'هذه الصفحة ليست البورتفوليو، بل مشروع لتعلّم Three.js وGSAP.',
  portfolio: 'شاهد البورتفوليو',
  tools: 'Angular، TypeScript، React، Next.js، React Native، Flutter',
  statement:
    'أبني واجهات تُقرأ في الاتجاهين كما يجب. أعمل بـ Angular وReact وNext.js، وبالعناية نفسها على الهاتف بـ React Native وFlutter، وأحب أن تستجيب الصفحة حين تلمسها.',
  facts: [
    { label: 'المدينة', value: 'الرياض، مع تصريح عمل في السعودية' },
    { label: 'حاليًا', value: 'متاح للعمل في تطوير الواجهات بالرياض' },
    { label: 'التدريب', value: 'Elevate Tech منذ يوليو 2026، ومعهد ITI في 2025' },
    { label: 'الدراسة', value: 'بكالوريوس تقنية المعلومات، جامعة دمنهور، 2024' },
  ],
  skills: [
    {
      title: 'Angular',
      body: 'أداتي الأولى. أبني بـ Signals ومسارات تُحمَّل عند الحاجة، وأفصل البيانات عن الشاشات.',
      detail: 'Signals, RxJS, NgRx, Signal Store, Nx, SSR',
      pattern: 'dots',
      shape: 2,
    },
    {
      title: 'React وNext.js',
      body: 'متاجر ونماذج، ومدير مهام متكامل بتسجيل دخول وقاعدة بيانات.',
      detail: 'React 19, App Router, Redux Toolkit, React Hook Form',
      pattern: 'grid',
      shape: 1,
    },
    {
      title: 'تطبيقات الهاتف',
      body: 'الأفكار نفسها في جيبك، حتى وحدات Kotlin الأصلية حين يحتاجها التطبيق.',
      detail: 'React Native مع Expo, Flutter مع Bloc وDio',
      pattern: 'rings',
      shape: 0,
    },
    {
      title: 'العربية والإنجليزية',
      body: 'تصميم ينقلب اتجاهه فعلًا، لا كلمات مترجمة فقط. بدّل لغة هذه الصفحة وجرّب.',
      detail: 'الاتجاهان RTL وLTR، وتصميم متجاوب، وسهولة الوصول',
      pattern: 'sun',
      shape: 3,
    },
  ],
  projects: [
    {
      id: 'teacher',
      description:
        'مساحة عمل لتدريس العلوم الخصوصي في الإمارات، بُنيت على احتياجات حقيقية من واقع العمل.',
      made: 'Angular 22, Signals, Tailwind CSS, Vitest',
      notes: [
        'جدول أسبوعي يعرض توقيت الإمارات ومصر جنبًا إلى جنب',
        'مدفوعات وتقارير شهرية وبنك أسئلة وأوراق عمل',
        'العربية أولًا مع نسخة إنجليزية كاملة، وأكثر من 100 اختبار',
      ],
      alt: 'لوحة تحكم مساعد المعلّم بالعربية، وفيها دروس اليوم والمدفوعات والإجراءات السريعة.',
      hint: 'اضغط على أي نافذة لتأتي إلى الأمام.',
    },
    {
      id: 'feloos',
      description:
        'تطبيق ميزانية لأندرويد يحوّل إشعارات البنك وإنستاباي إلى مصروفات مبدئية تراجعها قبل حفظها.',
      made: 'React Native, Expo, TypeScript, Kotlin',
      notes: [
        'أضف المصروف بالكتابة أو الصوت أو صورة الفاتورة',
        'ميزانيات وأهداف ادخار، وأداة على الشاشة الرئيسية',
        'نسخ أندرويد تُبنى على GitHub Actions',
      ],
      alt: 'أربع شاشات من فلوس: الرئيسية، وإضافة مصروف، واختيار العملة، والرئيسية بالوضع الداكن.',
      hint: 'اضغط على الشبكة لترسل إشعارًا يسري فيها.',
    },
    {
      id: 'medical',
      description: 'كتالوج بلغتين لتصفح الأجهزة الطبية والمقارنة بينها جنبًا إلى جنب.',
      made: 'Angular, Signals, Tailwind CSS',
      notes: ['عربي وإنجليزي، والتصميم كله يبدّل اتجاهه', 'تصفية حسب الفئة والعلامة التجارية'],
      alt: 'الصفحة الرئيسية لموقع AM Medical بالعربية، وفيها حضّانة لحديثي الولادة.',
    },
    {
      id: 'nexus',
      description: 'متجر بنظام تصميم مكتوب من الصفر، بلا مكتبة واجهات جاهزة.',
      made: 'React 19, Redux Toolkit, React Hook Form',
      notes: [
        'السلة والمفضلة والمنتجات في Redux Toolkit',
        'صفحات محمية، ونماذج تتحقق من المدخلات، ومظهر داكن وفاتح',
      ],
      alt: 'الصفحة الرئيسية لمتجر Nexus، وفيها البحث وفئات المنتجات.',
    },
  ],
  process: [
    {
      title: 'أبدأ من الحاجة',
      body: 'أبدأ ممن سيستخدم التطبيق. مشروع Teacher Assistant خرج من احتياجات تدريس حقيقية تتكرر كل أسبوع.',
    },
    {
      title: 'أخطّط قبل الكود',
      body: 'أكتب خارطة الطريق وبنية المشروع أولًا، فيبقى تعديله سهلًا بعد ذلك.',
    },
    {
      title: 'أبني في اتجاهين',
      body: 'مكوّنات صغيرة وبيانات محددة الأنواع، وتصميم يعمل بالعربية والإنجليزية من أول شاشة.',
    },
    {
      title: 'أختبر وأنشر',
      body: 'اختبارات بـ Vitest، وبناء على GitHub Actions، ورابط حيّ تفتحه بنفسك.',
    },
  ],
  questions: [
    {
      q: 'هل أنت متاح للعمل؟',
      a: 'نعم. أعيش في الرياض، ومعي تصريح عمل في السعودية، وأرحّب بفرص العمل في تطوير الواجهات.',
    },
    {
      q: 'Angular أم React؟',
      a: 'الاثنان. تركيزي الأول على Angular، وبنيت متاجر وتطبيقات متكاملة بـ React وNext.js.',
    },
    {
      q: 'هل عملت ضمن فريق؟',
      a: 'نعم. بنيت أجزاء من Rose App، متجر جماعي داخل مشروع Nx مشترك في Elevate Tech، وسلّمت مشاريع بأسلوب Scrum في ITI.',
    },
    {
      q: 'هل يمكنني رؤية الكود؟',
      a: 'نعم. كل مشروع في الأعلى معه رابط الكود على GitHub، ومعظمها له نسخة حيّة أيضًا.',
    },
    {
      q: 'كيف صُنعت هذه الصفحة؟',
      a: 'هي مشروعي للتدرّب على Three.js وGSAP داخل Angular. يرسم Three.js الزجاج الذي يثني العناوين الحقيقية، ويُظهر GSAP الكلام مع التمرير. أما البورتفوليو فموقع مستقل.',
    },
  ],
  contactIntro: 'عندك مشروع أو وظيفة أو مجرد سؤال؟ احكِ لي عنه وسأرد عليك بالبريد.',
  contactLinks: [
    { name: 'البريد', text: LINKS.email, url: `mailto:${LINKS.email}` },
    { name: 'السيرة الذاتية', text: 'افتح سيرتي الذاتية (PDF)', url: LINKS.cv },
    { name: 'GitHub', text: 'github.com/ibmael', url: LINKS.github },
    { name: 'LinkedIn', text: 'in/ibrahimelghandour', url: LINKS.linkedin },
    { name: 'البورتفوليو', text: 'ibrahimmahmoud.vercel.app', url: LINKS.portfolio },
  ],
  ui: {
    nav: { label: 'الصفحة', about: 'عنّي', work: 'أعمالي', play: 'جرّب', contact: 'تواصل' },
    seeWork: 'شاهد أعمالي',
    live: 'افتحه مباشرة',
    code: 'الكود على GitHub',
    toolsLabel: 'أدوات أستخدمها',
    skillsLabel: 'ما أقدّمه',
    playTitle: 'اثنِ الضوء بنفسك',
    playBody: 'أمسك الزجاج وارمِه، أو غيّر خامته، أو واصل الضغط عليه حتى ينكسر.',
    shape: 'الشكل',
    shapes: ['حلقة', 'عقدة', 'زهرة', 'حصاة'],
    bend: 'الانثناء',
    spread: 'تشتت الألوان',
    spin: 'الدوران',
    processTitle: 'كيف أعمل',
    questionsTitle: 'أسئلة في محلها',
    say: ['قل', 'مرحبًا'],
    greet: 'أهلًا',
    toTop: 'إلى الأعلى',
  },
  form: {
    name: { label: 'الاسم', error: 'اكتب اسمك.' },
    email: { label: 'البريد الإلكتروني', error: 'اكتب بريدًا مثل name@example.com.' },
    message: { label: 'الرسالة', error: 'اكتب جملة أو جملتين.' },
    send: 'أرسل الرسالة',
    sending: 'جارٍ الإرسال',
    sent: 'وصلت رسالتك. سأرد عليك بالبريد.',
    failed: 'لم تُرسل الرسالة. تأكد من اتصالك ثم أرسلها مرة أخرى.',
    mail: `سيفتح تطبيق البريد لديك والرسالة جاهزة للإرسال. إن لم يفتح، راسلني على ${LINKS.email}.`,
  },
};
