import type { UiLang } from './badini';

export interface LanguageOption {
  code: string;
  ku: string;
  en: string;
  ar: string;
}

export const LANGUAGES: LanguageOption[] = [
  {
    code: 'ku-Ar',
    ku: 'کوردیا بادینی (عەرەبی)',
    en: 'Badini Kurdish (Arabic)',
    ar: 'الكردية البادينية (عربي)',
  },
  {
    code: 'ku-Latn',
    ku: 'کوردیا بادینی (لاتینی)',
    en: 'Badini Kurdish (Latin)',
    ar: 'الكردية البادينية (لاتيني)',
  },
  { code: 'ar', ku: 'عەرەبی', en: 'Arabic', ar: 'العربية' },
  { code: 'en', ku: 'ئینگلیزی', en: 'English', ar: 'الإنجليزية' },
  { code: 'de', ku: 'ئەلمانی', en: 'German', ar: 'الألمانية' },
  { code: 'tr', ku: 'تورکی', en: 'Turkish', ar: 'التركية' },
  { code: 'fr', ku: 'فەرەنسی', en: 'French', ar: 'الفرنسية' },
  { code: 'fa', ku: 'فارسی', en: 'Persian', ar: 'الفارسية' },
  { code: 'es', ku: 'ئیسپانی', en: 'Spanish', ar: 'الإسبانية' },
  { code: 'it', ku: 'ئیتالی', en: 'Italian', ar: 'الإيطالية' },
  { code: 'nl', ku: 'هۆلەندی', en: 'Dutch', ar: 'الهولندية' },
  { code: 'sv', ku: 'سویدی', en: 'Swedish', ar: 'السويدية' },
  { code: 'ru', ku: 'ڕووسی', en: 'Russian', ar: 'الروسية' },
  { code: 'zh', ku: 'چینی', en: 'Chinese', ar: 'الصينية' },
  { code: 'ja', ku: 'یابانی', en: 'Japanese', ar: 'اليابانية' },
];

export interface QuickPhrase {
  id: string;
  from: string;
  to: string;
  text: string;
  label: Record<UiLang, string>;
}

export const QUICK_PHRASES: QuickPhrase[] = [
  {
    id: 'market',
    from: 'ku-Ar',
    to: 'en',
    text: 'ئەز یێ دچمە بازاری، تە پێدڤی ب چ تشتەکی هەیە؟',
    label: {
      ku: 'نموونەیا بادینی ← ئینگلیزی',
      en: 'Badini → English sample',
      ar: 'نموذج باديني ← إنجليزي',
    },
  },
  {
    id: 'weather',
    from: 'en',
    to: 'ku-Ar',
    text: 'Please wait a little, the weather is cold today and we will go to Duhok tomorrow.',
    label: {
      ku: 'ئینگلیزی ← بادینی',
      en: 'English → Badini sample',
      ar: 'إنجليزي ← باديني',
    },
  },
  {
    id: 'sorani-check',
    from: 'ku-Ar',
    to: 'en',
    text: 'من زۆر پێویستم بە هاوکاری لەگەڵ تۆ هەیە، چونکە ئێستا لێرە نییە.',
    label: {
      ku: 'تاقیکرنا ڕاستڤەکرنا بادینی',
      en: 'Test Badini Sorani-cleanup',
      ar: 'اختبار تصحيح البادينية',
    },
  },
];

export interface UiDictionary {
  brand: string;
  tagline: string;
  navTranslate: string;
  navHistory: string;
  navAbout: string;
  heroTitle: string;
  heroSub: string;
  autoDetect: string;
  from: string;
  to: string;
  swapLabel: string;
  style: string;
  normal: string;
  formal: string;
  everyday: string;
  inputTitle: string;
  outputTitle: string;
  inputPlaceholder: string;
  outputPlaceholder: string;
  clear: string;
  fixBadini: string;
  fixing: string;
  fixed: string;
  maxWords: string;
  wordsUnit: string;
  copy: string;
  copied: string;
  speak: string;
  stopSpeak: string;
  explainBtn: string;
  explaining: string;
  explainTitle: string;
  close: string;
  translate: string;
  translatingBtn: string;
  camera: string;
  gallery: string;
  removeImage: string;
  imagePreviewAlt: string;
  history: string;
  clearHistory: string;
  loadHistory: string;
  deleteItem: string;
  aboutTitle: string;
  aboutOwner: string;
  aboutText: string;
  footer: string;
  themeLabel: string;
  uiLangLabel: string;
  soraniFoundPrefix: string;
  soraniCleanBtn: string;
  quickTryLabel: string;
  empty: string;
  working: string;
  noText: string;
  imageBad: string;
  imageType: string;
  imageSize: string;
  tooLong: string;
  apiKey: string;
  quota: string;
  timeout: string;
  network: string;
  server: string;
  rate: string;
  busy: string;
  historyEmpty: string;
  imageMarker: string;
  studioName: string;
  tabText: string;
  tabMedia: string;
  tabSubtitles: string;
  tabProofread: string;
  tabHistory: string;
  tabAbout: string;
  mediaTitle: string;
  mediaDesc: string;
  uploadDocBtn: string;
  uploadImageHint: string;
  downloadTxt: string;
  subTitle: string;
  subDesc: string;
  uploadSrtBtn: string;
  loadSampleSrt: string;
  cuesCount: string;
  timingCol: string;
  sourceCol: string;
  targetCol: string;
  translateCues: string;
  downloadSub: string;
  noCues: string;
  proofTitle: string;
  proofDesc: string;
  proofInputPlaceholder: string;
  proofOutputTitle: string;
  proofRunBtn: string;
  proofInstantBtn: string;
  historySearchPlaceholder: string;
}

export const DICT: Record<UiLang, UiDictionary> = {
  ku: {
    brand: 'وەرگێڕان',
    tagline: 'بادینی و زمانێن جیهانی',
    navTranslate: 'وەرگێڕ',
    navHistory: 'دووماهی',
    navAbout: 'دەربارە',
    heroTitle: 'پەیڤ و دەقان ب ئاسانی وەربگێڕە',
    heroSub: 'ژ کوردیا بادینی بۆ زمانێن جیهانی و بەروڤاژی، ب تەمامی ب بادینیا پاقژ.',
    autoDetect: 'ناسینا ئۆتۆماتیک',
    from: 'ژ زمانێ',
    to: 'بۆ زمانێ',
    swapLabel: 'گوهۆڕینا زمانان',
    style: 'شێواز:',
    normal: 'ئاسایی',
    formal: 'فەرمی',
    everyday: 'ڕۆژانە',
    inputTitle: 'دەقێ تە',
    outputTitle: 'وەرگێڕان',
    inputPlaceholder: 'دەقێ خۆ ل ڤێرێ بنڤیسە...',
    outputPlaceholder: 'وەرگێڕان ل ڤێرێ دیار دبیت...',
    clear: 'پاقژکرن',
    fixBadini: 'ڕاستڤەکرنا بادینی',
    fixing: 'ڕێنڤیسا بادینی دهێتە ڕاستڤەکرن...',
    fixed: 'ڕێنڤیس ب بادینیا پاقژ هاتە ڕاستڤەکرن ✓',
    maxWords: 'هەتا 3000 پیتان',
    wordsUnit: 'پەیڤ',
    copy: 'کۆپی',
    copied: 'هاتە کۆپیکرن ✓',
    speak: 'بخوینە',
    stopSpeak: 'بۆستە',
    explainBtn: 'شرۆڤەکرن و نموونە',
    explaining: 'شرۆڤەکرن و نموونە دهێنە بەرهەڤکرن...',
    explainTitle: 'شرۆڤەکرن و نموونە ب زیرەکییا دەستکرد',
    close: 'گرتن',
    translate: 'وەرگێڕان',
    translatingBtn: 'چاڤەڕێ بە...',
    camera: 'کامێرا',
    gallery: 'گالەری',
    removeImage: 'ژێبرنا وێنەی',
    imagePreviewAlt: 'دیتنا وێنەی',
    history: 'وەرگێڕانێن دووماهیێ',
    clearHistory: 'ژێبرنا هەمییان',
    loadHistory: 'ڤەکرن',
    deleteItem: 'ژێبرن',
    aboutTitle: 'دەربارەی سایتی',
    aboutOwner: 'ئەڤ سایتە هاتییە دروستکرن ژ لایێ غریب احمد ڤە.',
    aboutText:
      'ئەڤ سایتە ب مەبەستا پشتەڤانیکرنا زمانێ کوردی یێ بادینی و ئاسانکرنا وەرگێڕانێ د ناڤبەرا بادینی و زمانێن جیهانی دا، ب شێوەیەکێ بلەز و پاقژ هاتییە دروستکرن.',
    footer:
      'دەق و وێنە ب تنێ پشتی داخوازییا وەرگێڕانێ بۆ زیرەکییا دەستکرد دهێنە هنارتن.',
    themeLabel: 'گوهۆڕینا دۆخێ ڕووناهی و تاریکێ',
    uiLangLabel: 'زمانێ ڕووکاری',
    soraniFoundPrefix: 'پەیڤێن نەبادینی هاتنە دیتن:',
    soraniCleanBtn: 'بکە بادینی',
    quickTryLabel: 'نموونەیێن بلەز:',
    empty: 'بێ زەحمەت دەقەکێ بنڤیسە یان وێنەیەکێ هەلبژێرە.',
    working: 'دەمەکێ کورت چاڤەڕێ بکە...',
    noText: 'چ نڤیسینەکا دیار د ناڤ وێنەی دا نەهاتە دیتن.',
    imageBad:
      'ئەڤ وێنەیە ناهێتە خواندن. بێ زەحمەت JPEG یان PNG بکاربینە.',
    imageType: 'جورێ وێنەی نەگونجایە. JPEG، PNG یان WebP هەلبژێرە.',
    imageSize: 'وێنە گەلەک مەزنە. وێنەیەکێ بچووکتر هەلبژێرە.',
    tooLong: 'دەق ژ 3000 پیتان پترە! بێ زەحمەت کێمتر بکە دا بهێتە وەرگێڕان.',
    apiKey: 'کێشە د کلیلێ API دا هەیە. پێدڤییە خودانێ سایتی بپشکنیت.',
    quota: 'سنوورێ بکارئینانێ تژی بوویە. دەمەکێ دی جارەکا دی تاقی بکە.',
    timeout: 'دەمێ داخوازییێ ب دووماهی هات. جارەکا دی تاقی بکە.',
    network: 'کێشەیا ئینتەرنێتێ هەیە. پەیوەندییا خۆ بپشکنە.',
    server: 'خەلەتییەکا سێرڤەری چێبوو. دەمەکێ دی تاقی بکە.',
    rate: 'گەلەک ب لەزی داخوازی هاتنە هنارتن. کێمەکێ چاڤەڕێ بکە.',
    busy: 'سیستەم نوکە یێ قەرەبالغە. پشتی چەند چرکەیان جارەکا دی تاقی بکە.',
    historyEmpty: 'هێشتا چ وەرگێڕان نەهاتینە پاراستن.',
    imageMarker: '[وەرگێڕانا وێنەی]',
    studioName: 'ستۆدیۆیا وەرگێڕانا بادینی',
    tabText: 'وەرگێڕانا دەقی',
    tabMedia: 'وێنە و بەلگەنامە',
    tabSubtitles: 'ژێرنووس (SRT)',
    tabProofread: 'ڕاستڤەکرنا بادینی',
    tabHistory: 'دووماهی',
    tabAbout: 'دەربارە',
    mediaTitle: 'وەرگێڕانا وێنە و بەلگەنامەیان',
    mediaDesc: 'وێنەیەکێ یان فایلەکێ نڤیسینێ (.txt / .md) بار بکە دا ب بادینیا پاقژ بهێتە وەرگێڕان.',
    uploadDocBtn: 'بارکرنا فایلێ نڤیسینێ (.txt)',
    uploadImageHint: 'وێنەیەکێ ژ کامێرا یان گالەری هەلبژێرە یان فایلێ نڤیسینێ بار بکە.',
    downloadTxt: 'دابەزاندنا فایلێ (.txt)',
    subTitle: 'وەرگێڕانا ژێرنووسێن ڤیدیۆیان (SRT / VTT)',
    subDesc: 'فایلێ ژێرنووسی بار بکە دا ب پاراستنا دەمێ ڕاستەقینە بهێتە وەرگێڕان.',
    uploadSrtBtn: 'هەلبژارتنا فایلێ SRT / VTT',
    loadSampleSrt: 'نموونەیا ژێرنووسی',
    cuesCount: 'دێر',
    timingCol: 'دەم',
    sourceCol: 'دەقێ ڕەسەن',
    targetCol: 'وەرگێڕان',
    translateCues: 'وەرگێڕانا ژێرنووسی',
    downloadSub: 'دابەزاندنا ژێرنووسی',
    noCues: 'چ دێرێن ژێرنووسی تێدا نەهاتنە دیتن. فایلەکێ SRT یان VTT بکاربینە.',
    proofTitle: 'ڕاستڤەکرنا ڕێنڤیس و بادینیکرن',
    proofDesc: 'دەقێ خۆ یێ تێکەل یان سۆرانی بنڤیسە دا ب خۆکار بۆ بادینیا دهۆک و زاخۆ بهێتە پاقژکرن.',
    proofInputPlaceholder: 'دەقێ کوردی ل ڤێرێ بنڤیسە بۆ ڕاستڤەکرنێ...',
    proofOutputTitle: 'ئەنجامێ بادینی یا پاقژ',
    proofRunBtn: 'پێداچوونا هویر ب زیرەکییا دەستکرد',
    proofInstantBtn: 'پاقژکرنا بلەز',
    historySearchPlaceholder: 'لێگەڕیان د ناڤ وەرگێڕانێن دووماهیێ دا...',
  },
  en: {
    brand: 'Translate',
    tagline: 'Badini & world languages',
    navTranslate: 'Translator',
    navHistory: 'History',
    navAbout: 'About',
    heroTitle: 'Translate words with ease',
    heroSub: 'From pure Badini Kurdish to world languages and back.',
    autoDetect: 'Auto-Detect',
    from: 'From',
    to: 'To',
    swapLabel: 'Swap languages',
    style: 'Style:',
    normal: 'Natural',
    formal: 'Formal',
    everyday: 'Everyday',
    inputTitle: 'Your text',
    outputTitle: 'Translation',
    inputPlaceholder: 'Type or paste your text here...',
    outputPlaceholder: 'Your translation will appear here...',
    clear: 'Clear',
    fixBadini: 'Fix Badini',
    fixing: 'Polishing Badini text...',
    fixed: 'Badini spelling fixed ✓',
    maxWords: 'Max 3000 chars',
    wordsUnit: 'words',
    copy: 'Copy',
    copied: 'Copied ✓',
    speak: 'Listen',
    stopSpeak: 'Stop',
    explainBtn: 'Explain & Examples',
    explaining: 'Preparing explanation & examples...',
    explainTitle: 'AI Explanation & Examples',
    close: 'Close',
    translate: 'Translate',
    translatingBtn: 'Translating...',
    camera: 'Camera',
    gallery: 'Gallery',
    removeImage: 'Remove image',
    imagePreviewAlt: 'Selected image preview',
    history: 'Recent translations',
    clearHistory: 'Clear all',
    loadHistory: 'Load',
    deleteItem: 'Delete',
    aboutTitle: 'About',
    aboutOwner: 'This website was created by Gharib Ahmad.',
    aboutText:
      'This website was created to support pure Badini Kurdish and make translation between Badini and world languages fast and accurate.',
    footer:
      'Text and images are sent to AI only when you request a translation.',
    themeLabel: 'Toggle light and dark theme',
    uiLangLabel: 'Interface language',
    soraniFoundPrefix: 'Non-Badini words detected:',
    soraniCleanBtn: 'Convert to Badini',
    quickTryLabel: 'Quick examples:',
    empty: 'Please enter text or choose an image.',
    working: 'Translating...',
    noText: 'No readable text was found in this image.',
    imageBad: 'This image could not be read. Please use a JPEG or PNG image.',
    imageType: 'Unsupported image type. Choose JPEG, PNG, or WebP.',
    imageSize: 'The image is too large. Please choose a smaller image.',
    tooLong: 'Text exceeds 3000 characters! Please shorten it.',
    apiKey: 'There is an API key problem. Check the server configuration.',
    quota: 'The usage quota has been reached. Please try again later.',
    timeout: 'The request timed out. Please try again.',
    network: 'Network error. Check your internet connection.',
    server: 'A server error occurred. Please try again later.',
    rate: 'Too many requests. Please wait a moment.',
    busy: 'The AI service is temporarily busy due to high demand. Please try again in a few seconds.',
    historyEmpty: 'No translations saved yet.',
    imageMarker: '[Image translation]',
    studioName: 'Badini Translation Studio',
    tabText: 'Text Translate',
    tabMedia: 'Image & Docs',
    tabSubtitles: 'Subtitles (SRT)',
    tabProofread: 'Badini Editor',
    tabHistory: 'History',
    tabAbout: 'About',
    mediaTitle: 'Image & Document Translation',
    mediaDesc: 'Upload a photo, screenshot, or plain text document (.txt / .md) to extract and translate.',
    uploadDocBtn: 'Upload document (.txt)',
    uploadImageHint: 'Choose a camera photo, gallery image, or text document.',
    downloadTxt: 'Download translated (.txt)',
    subTitle: 'Subtitle Translator (SRT / VTT)',
    subDesc: 'Upload an .srt or .vtt subtitle file to translate dialogue while keeping exact timestamps.',
    uploadSrtBtn: 'Upload SRT / VTT file',
    loadSampleSrt: 'Load sample SRT',
    cuesCount: 'cues',
    timingCol: 'Timestamp',
    sourceCol: 'Source dialogue',
    targetCol: 'Translated dialogue',
    translateCues: 'Translate Subtitles',
    downloadSub: 'Download Subtitle File',
    noCues: 'No valid subtitle cues found. Please upload an SRT or VTT file.',
    proofTitle: 'Badini Spelling & Dialect Editor',
    proofDesc: 'Paste mixed Kurdish or Sorani text to polish spelling, ergative grammar, and pure Badini vocabulary.',
    proofInputPlaceholder: 'Paste Kurdish text here to proofread and convert to pure Badini...',
    proofOutputTitle: 'Polished Badini Result',
    proofRunBtn: 'Deep AI Badini Proofread',
    proofInstantBtn: 'Instant Cleanup',
    historySearchPlaceholder: 'Search recent translations...',
  },
  ar: {
    brand: 'الترجمة',
    tagline: 'البادينية ولغات العالم',
    navTranslate: 'المترجم',
    navHistory: 'السجل',
    navAbout: 'حول الموقع',
    heroTitle: 'ترجم الكلمات بسهولة',
    heroSub: 'من الكردية البادينية الأصيلة إلى لغات العالم وبالعكس.',
    autoDetect: 'كشف تلقائي',
    from: 'من اللغة',
    to: 'إلى اللغة',
    swapLabel: 'تبديل اللغات',
    style: 'الأسلوب:',
    normal: 'طبيعي',
    formal: 'رسمي',
    everyday: 'يومي',
    inputTitle: 'النص',
    outputTitle: 'الترجمة',
    inputPlaceholder: 'اكتب النص هنا...',
    outputPlaceholder: 'ستظهر الترجمة هنا...',
    clear: 'مسح',
    fixBadini: 'تصحيح البادينية',
    fixing: 'جارٍ تصحيح النص الباديني...',
    fixed: 'تم تصحيح الإملاء بالبادينية ✓',
    maxWords: 'الحد الأقصى 3000 حرف',
    wordsUnit: 'كلمة',
    copy: 'نسخ',
    copied: 'تم النسخ ✓',
    speak: 'استمع',
    stopSpeak: 'إيقاف',
    explainBtn: 'شرح وأمثلة',
    explaining: 'جارٍ إعداد الشرح والأمثلة...',
    explainTitle: 'شرح وأمثلة بالذكاء الاصطناعي',
    close: 'إغلاق',
    translate: 'ترجم',
    translatingBtn: 'جارٍ الترجمة...',
    camera: 'الكاميرا',
    gallery: 'المعرض',
    removeImage: 'إزالة الصورة',
    imagePreviewAlt: 'معاينة الصورة',
    history: 'الترجمات الأخيرة',
    clearHistory: 'مسح الكل',
    loadHistory: 'فتح',
    deleteItem: 'حذف',
    aboutTitle: 'حول الموقع',
    aboutOwner: 'تم إنشاء هذا الموقع من قبل غريب أحمد.',
    aboutText:
      'تم إنشاء هذا الموقع لدعم اللغة الكردية البادينية وتسهيل الترجمة بينها وبين لغات العالم بسرعة ودقة.',
    footer:
      'لا يتم إرسال النصوص والصور إلى الذكاء الاصطناعي إلا عند طلب الترجمة.',
    themeLabel: 'تبديل الوضع الفاتح والداكن',
    uiLangLabel: 'لغة الواجهة',
    soraniFoundPrefix: 'تم العثور على كلمات غير بادينية:',
    soraniCleanBtn: 'تحويل إلى البادينية',
    quickTryLabel: 'نماذج سريعة:',
    empty: 'يرجى كتابة نص أو اختيار صورة.',
    working: 'جارٍ الترجمة...',
    noText: 'لم يتم العثور على نص واضح في الصورة.',
    imageBad: 'تعذرت قراءة الصورة. يرجى استخدام JPEG أو PNG.',
    imageType: 'نوع الصورة غير مدعوم. اختر JPEG أو PNG أو WebP.',
    imageSize: 'حجم الصورة كبير جدًا. اختر صورة أصغر.',
    tooLong: 'النص يتجاوز 3000 حرف! يرجى تقليله.',
    apiKey: 'توجد مشكلة في مفتاح API. يرجى التحقق من إعدادات الخادم.',
    quota: 'تم بلوغ حد الاستخدام. حاول لاحقًا.',
    timeout: 'انتهت مهلة الطلب. حاول مرة أخرى.',
    network: 'مشكلة في الاتصال. تحقق من الإنترنت.',
    server: 'حدث خطأ في الخادم. حاول لاحقًا.',
    rate: 'طلبات كثيرة جدًا. يرجى الانتظار قليلًا.',
    busy: 'الخدمة مزدحمة مؤقتًا بسبب كثرة الطلب. حاول مجددًا بعد ثوانٍ.',
    historyEmpty: 'لا توجد ترجمات محفوظة بعد.',
    imageMarker: '[ترجمة صورة]',
    studioName: 'استوديو الترجمة البادينية',
    tabText: 'ترجمة النصوص',
    tabMedia: 'الصور والمستندات',
    tabSubtitles: 'الترجمة المرئية (SRT)',
    tabProofread: 'محرر البادينية',
    tabHistory: 'السجل',
    tabAbout: 'حول الموقع',
    mediaTitle: 'ترجمة الصور والمستندات',
    mediaDesc: 'ارفع صورة أو مستندًا نصيًا (.txt / .md) لاستخراج النص وترجمته إلى البادينية الأصيلة.',
    uploadDocBtn: 'رفع ملف نصي (.txt)',
    uploadImageHint: 'اختر صورة من الكاميرا أو المعرض أو ارفع ملفًا نصيًا.',
    downloadTxt: 'تنزيل الملف المترجم (.txt)',
    subTitle: 'ترجمة ملفات الترجمة المرئية (SRT / VTT)',
    subDesc: 'ارفع ملف ترجمة للحفاظ على التوقيت الدقيق مع ترجمة الحوار بالكامل.',
    uploadSrtBtn: 'اختيار ملف SRT / VTT',
    loadSampleSrt: 'تحميل نموذج SRT',
    cuesCount: 'مقطع',
    timingCol: 'التوقيت',
    sourceCol: 'النص الأصلي',
    targetCol: 'الترجمة',
    translateCues: 'ترجمة المقاطع',
    downloadSub: 'تنزيل ملف الترجمة',
    noCues: 'لم يتم العثور على مقاطع ترجمة صالحة. يرجى استخدام ملف SRT أو VTT.',
    proofTitle: 'مدقق ومحرر الكردية البادينية',
    proofDesc: 'أدخل النص الكردي لتصحيح الإملاء والقواعد وتحويل المفردات السورانية إلى بادينية أصيلة.',
    proofInputPlaceholder: 'اكتب النص الكردي هنا للتدقيق والتصحيح...',
    proofOutputTitle: 'النتيجة بالبادينية الأصيلة',
    proofRunBtn: 'تدقيق عميق بالذكاء الاصطناعي',
    proofInstantBtn: 'تنظيف فوري',
    historySearchPlaceholder: 'البحث في الترجمات الأخيرة...',
  },
};

export function getLanguageLabel(code: string, ui: UiLang): string {
  if (code === 'auto') return DICT[ui].autoDetect;
  const found = LANGUAGES.find((l) => l.code === code);
  return found ? found[ui] : code;
}
