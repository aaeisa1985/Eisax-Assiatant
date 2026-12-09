/* ==========================================================================
   مصروفي / Masrofi — Bilingual i18n (Arabic RTL + English LTR)
   ========================================================================== */
(() => {
  'use strict';

  const LANG_KEY = 'masrofi.lang';

  const DICT = {
    ar: {
      appName: 'مصروفي',
      appDesc: 'متابعة بسيطة لمصاريفك وحساباتك من وقت الراتب لباقي الشهر.',
      currency: 'د.إ',
      headerSubDefault: 'ملخص الشهر',
      headerSubCycle: 'من يوم {date}',
      headerSubAccounts: '{n} حساب',
      toggleThemeAria: 'تبديل المظهر',
      toggleLangAria: 'التبديل إلى الإنجليزية',
      toggleLangBtn: 'EN',
      settingsAria: 'الإعدادات',
      closeAria: 'إغلاق',

      // Dock
      navHome: 'الرئيسية',
      navAddExpense: 'سجل مصروف',
      navAccounts: 'الحسابات',

      // Hero
      sinceDate: 'من يوم {date}',
      newCycleBtn: 'دورة جديدة',
      netRemainingLabel: 'صافي المتبقي معاك',
      overSalary: 'تجاوزت الراتب بـ {amt}',
      pctOfSalary: 'اتصرف {pct}% من الراتب',
      statSpent: 'اتصرف',
      statLiquid: 'بنوك وكاش',
      statCredit: 'للكريدت',

      // Smart bar
      smartPlaceholder: 'اكتب مصروفك أو الصق رسالة البنك...',
      smartMicAria: 'تسجيل بالصوت',
      smartStopAria: 'إيقاف التسجيل',
      smartSendAria: 'تحليل وتسجيل',
      smartSetupHint: 'اربط مفتاح Groq المجاني للتسجيل بالصوت ورسائل البنك',
      smartSetupBtn: 'إعداد الآن',

      // Home accounts & banner
      creditOwed: 'عليه {amt}',
      otherCardsTitle: 'كروت أخرى ({n})',
      otherCardsOwed: 'عليها {amt}',
      salaryBannerTitle: 'هل استلمت الراتب؟ ({amt})',
      salaryBannerSub: 'موعد الراتب كان يوم {date}',
      receiveSalaryBtn: 'استلمت الراتب',
      dismissBtn: 'تجاهل',

      // Breakdown
      breakdownTitle: 'فلوسك راحت فين',
      batchCategorizeBtn: 'رتّب بالذكاء الاصطناعي',
      batchCategorizing: 'جاري الترتيب...',
      showLess: 'عرض أقل',
      showAllCats: 'عرض كل التصنيفات ({n})',

      // Transactions
      txTitle: 'المعاملات',
      scopeCycle: 'الدورة الحالية',
      scopeAll: 'الكل',
      searchAria: 'بحث في المعاملات',
      searchPlaceholder: 'ابحث بالوصف عربي أو English...',
      clearSearchAria: 'مسح البحث',
      filteredBy: 'تصفية حسب:',
      clearFilter: 'إلغاء التصفية',
      emptyFilteredTitle: 'لا توجد معاملات مطابقة',
      emptyFilteredSub: 'جرّب مسح البحث أو إلغاء التصفية.',
      emptyDefaultTitle: 'لا توجد مصاريف مسجلة بعد',
      emptyDefaultSub: 'اكتب في الشريط الذكي بالأعلى أو اضغط «سجل مصروف» بالأسفل.',
      today: 'النهارده',
      yesterday: 'امبارح',
      deletedAccount: 'حساب محذوف',
      accountFallback: 'حساب',
      defaultExpenseNote: 'مصروف',
      defaultTransferNote: 'تحويل بين الحسابات',
      payCardNote: 'سداد {name}',
      defaultIncomeNote: 'إضافة رصيد',
      monthlySalaryNote: 'الراتب الشهري',

      // Accounts view
      accountsTitle: 'حساباتك',
      accountsSummary: 'سيولة: {liquid} · كريدت مستخدم: {credit}',
      transferPayBtn: 'تحويل / سداد',
      newAccountBtn: 'حساب جديد',
      emptyAccountsTitle: 'لا توجد حسابات بعد',
      emptyAccountsSub: 'أضف حسابات البنك أو الكاش أو الكريدت كارد لتبدأ التتبع.',
      banksAndCash: 'البنوك والكاش ({n})',
      primaryCredit: 'الكريدت الأساسي ({n})',
      rareCards: 'كروت نادرة الاستخدام ({n})',
      availOfLimit: 'متاح {avail} من {limit}',
      usedOnCard: 'مسحوب من الكارت',
      noDebt: 'خالي من المديونية',
      payBtn: 'سداد',
      typeBank: 'بنك',
      typeCash: 'كاش',
      typeCredit: 'كريدت كارد',
      typeCreditShort: 'كريدت',

      // Expense sheet
      newExpenseTitle: 'مصروف جديد',
      editExpenseTitle: 'تعديل المصروف',
      howMuchSpent: 'صرفت كام؟',
      descLabel: 'الوصف',
      descOptional: '(عربي أو English — اختياري)',
      descPlaceholder: 'مثال: قهوة، Uber، طلبات البيت',
      paidFromLabel: 'اتخصم من',
      hideOtherCards: 'إخفاء الكروت الأخرى',
      showOtherCards: '+ كروت أخرى ({n})',
      allAccountsRare: 'كل الحسابات مصنفة ككروت نادرة بالأسفل',
      categoryLabel: 'التصنيف',
      dateTimeLabel: 'التاريخ والوقت:',
      nowLabel: 'الآن',
      txTimeLabel: 'وقت المعاملة',
      saveExpenseBtn: 'حفظ المصروف',
      saveEditBtn: 'حفظ التعديل',
      deleteExpenseBtn: 'حذف المصروف',

      // Account sheet
      newAccountTitle: 'حساب جديد',
      editAccountTitle: 'تعديل الحساب',
      accountTypeLabel: 'النوع',
      accountNameLabel: 'اسم الحساب',
      accountNamePlaceholder: 'مثال: ENBD، ADCB، كاش، Visa',
      currentBalanceLabel: 'الرصيد الحالي',
      creditUsedLabel: 'المسحوب حالياً (عليك)',
      creditLimitLabel: 'الحد الائتماني',
      optionalTag: '(اختياري)',
      optionalPlaceholder: 'اختياري',
      rareToggleTitle: 'كارت نادر الاستخدام',
      rareToggleDesc: 'يُخفى من شاشة المصروف السريع ويظهر في قسم «كروت أخرى».',
      saveAccountBtn: 'حفظ الحساب',
      deleteAccountBtn: 'حذف الحساب',

      // Transfer sheet
      transferSheetTitle: 'تحويل أو إضافة رصيد',
      editTxTitle: 'تعديل العملية',
      modeTransfer: 'تحويل / سداد كارت',
      modeIncome: 'إضافة رصيد / دخل',
      amountLabel: 'المبلغ',
      fromAccountLabel: 'من حساب',
      toAccountLabel: 'إلى حساب',
      intoAccountLabel: 'في حساب',
      noteLabel: 'ملاحظة',
      transferNotePlaceholder: 'مثال: سداد فيزا، سحب ATM، مكافأة',
      transferHelper: 'التحويل أو سداد الكارت ينقل الرصيد بين حساباتك ولا يزيد إجمالي مصاريف الراتب.',
      incomeHelper: 'إضافة رصيد أو دخل تزيد رصيد الحساب دون التأثير على عداد المصاريف.',
      submitTransferBtn: 'تنفيذ العملية',
      deleteTxBtn: 'حذف العملية',

      // AI Preview sheet
      aiPreviewTitle: 'مراجعة وتسجيل',
      aiLocalBadge: 'تحليل محلي',
      aiGroqBadge: 'Groq · {sec} ث',
      aiCommitBtn: 'حفظ وتسجيل',
      kindExpense: 'مصروف',
      kindTransfer: 'تحويل / سداد',
      kindIncome: 'إضافة رصيد',

      // Settings sheet
      settingsTitle: 'الإعدادات',
      groqSectionTitle: 'الذكاء الاصطناعي (Groq)',
      groqKeyLabel: 'مفتاح Groq API',
      groqModelLabel: 'الموديل السريع',
      saveGroqBtn: 'حفظ المفتاح',
      testGroqBtn: 'اختبار الاتصال',
      groqNoticeSummary: 'يُرسل النص وبيانات الحسابات إلى Groq',
      groqDataHint: 'عند التحليل، يُرسل النص أو رسالة البنك إلى Groq مع أسماء الحسابات وأنواعها ومعرّفاتها. عند التسجيل الصوتي، يُرسل الصوت للتفريغ ثم يُحلّل النص.',
      groqPrivacyHint: 'عند التصنيف الجماعي، تُرسل أوصاف المصروفات ومبالغها ومعرّفاتها. يُستخدم مفتاحك لمصادقة الطلبات ويُستبعد من النسخ الاحتياطية. احصل على مفتاح من',
      appearanceSectionTitle: 'المظهر واللغة',
      languageLabel: 'اللغة',
      themeLabel: 'المظهر',
      themeAuto: 'تلقائي',
      themeLight: 'فاتح',
      themeDark: 'داكن',
      salarySectionTitle: 'الراتب ودورة الشهر',
      salaryAmountLabel: 'قيمة الراتب',
      paydayLabel: 'يوم الراتب',
      paydayNone: 'بدون تحديد',
      paydayDay: 'يوم {d}',
      salaryAccountLabel: 'حساب إيداع الراتب',
      firstAvailableAccount: 'أول حساب متاح',
      cycleInfo: 'الدورة الحالية بدأت يوم {date} · اتصرف {spent}',
      saveSalaryBtn: 'حفظ الراتب',
      startNewCycleBtn: 'بدء دورة جديدة الآن',
      backupSectionTitle: 'النسخ الاحتياطي والبيانات',
      exportJsonBtn: 'تصدير JSON',
      exportCsvBtn: 'تصدير CSV',
      importJsonBtn: 'استيراد نسخة',
      resetDataBtn: 'مسح البيانات',
      installSectionTitle: 'تثبيت التطبيق على الموبايل',
      installNowBtn: 'تثبيت التطبيق الآن',
      installHint: 'على أندرويد (Chrome): افتح القائمة ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». على آيفون (Safari): اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».',

      // Onboarding
      onboardTitle: 'إعداد سريع لمحفظتك',
      onboardSub: 'اكتب الرصيد المتاح في حساباتك الحالية بالدرهم الإماراتي عشان التطبيق يحسب المتبقي بدقة من أول لحظة.',
      onboardAccountsLabel: 'حساباتك الحالية',
      onboardAddRowBtn: '+ إضافة حساب',
      onboardRareNote: 'تقدر تضيف الكروت نادرة الاستخدام في أي وقت من تبويب «الحسابات».',
      onboardSalaryLabel: 'الراتب',
      onboardSubmitBtn: 'ابدأ استخدام مصروفي',
      onboardPlaceholderUsed: 'مسحوب',
      onboardPlaceholderBal: 'الرصيد',
      starterBank1: 'بنك 1',
      starterBank2: 'بنك 2',
      starterCash: 'كاش',
      starterCredit: 'كريدت أساسي',

      // Confirm & Toast
      confirmTitle: 'تأكيد',
      cancelBtn: 'إلغاء',
      confirmBtn: 'تأكيد',
      undoBtn: 'تراجع',

      // Validation & Messages
      errAmountPositive: 'اكتب مبلغاً صحيحاً أكبر من صفر',
      errPickAccount: 'اختر الحساب الذي تم الصرف منه',
      errAccountName: 'اكتب اسم الحساب',
      errSameAccount: 'اختر حسابين مختلفين للتحويل',
      errAllAmountsPositive: 'تأكد من أن كل المبالغ أكبر من صفر',
      errSaveStorage: 'تعذر حفظ البيانات على هذا الجهاز',
      errAddAccountFirst: 'أضف حساباً أولاً من تبويب الحسابات',
      errGroqInvalidKey: 'مفتاح Groq غير صحيح — راجع الإعدادات',
      errSmartNoAmount: 'لم أتعرف على المبلغ — اكتب مثلاً: 45 قهوة كاش',
      errVoiceNeedsKey: 'أضف مفتاح Groq في الإعدادات لتفعيل التسجيل الصوتي',
      errVoiceUnsupported: 'التسجيل الصوتي غير مدعوم في هذا المتصفح',
      errMicDenied: 'تعذر الوصول للميكروفون — اسمح بالإذن من المتصفح',
      errVoiceEmpty: 'لم أسمع صوتاً واضحاً — حاول مرة أخرى',
      errVoiceFailed: 'تعذر تفريغ الصوت: {msg}',
      errCategorizeFailed: 'تعذر التصنيف: {msg}',
      errEnterGroqKey: 'أدخل مفتاح Groq أولاً',
      errTimeout: 'انتهت مهلة الاتصال',
      errConnFailed: 'فشل الاتصال',
      errInvalidFile: 'الملف المختار غير صالح',

      msgNewCycleTitle: 'بدء دورة راتب جديدة',
      msgNewCycleBody: 'هيبدأ عداد المصاريف من الصفر دلوقتي، مع الاحتفاظ بكل المعاملات القديمة في السجل.',
      msgStartCycleOk: 'بدء الدورة',
      msgNewCycleStarted: 'بدأت دورة جديدة من الآن',
      msgSalaryAdded: 'تم إضافة الراتب وبدء دورة جديدة',
      msgExpenseUpdated: 'تم تعديل المصروف',
      msgExpenseSaved: 'تم تسجيل المصروف',
      msgExpenseUndone: 'تم التراجع عن المصروف',
      msgExpenseDeleted: 'تم حذف المصروف',
      msgExpenseRestored: 'تم استرجاع المصروف',
      msgAccountUpdated: 'تم تحديث الحساب',
      msgAccountAdded: 'تم إضافة الحساب',
      msgAccountDeleted: 'تم حذف الحساب',
      msgDeleteAccountTitle: 'حذف «{name}»',
      msgDeleteAccountLinked: 'الحساب ده مرتبط بـ {n} معاملة. عند حذفه، المعاملات دي هتتحذف من السجل.',
      msgDeleteAccountConfirm: 'هل أنت متأكد من حذف هذا الحساب؟',
      msgTxUpdated: 'تم تعديل العملية',
      msgTransferDone: 'تم التحويل بنجاح',
      msgIncomeDone: 'تم إضافة الرصيد',
      msgTxDeleted: 'تم حذف العملية',
      msgTxRestored: 'تم استرجاع العملية',
      msgBatchSavedMulti: 'تم تسجيل {n} معاملات',
      msgBatchSavedOne: 'تم تسجيل المعاملة',
      msgBatchUndone: 'تم التراجع عن المعاملات',
      msgBatchCategorized: 'تم تصنيف {n} معاملة',
      msgBatchAlreadyCategorized: 'كل المعاملات مصنفة بالفعل',
      msgGroqSaved: 'تم حفظ مفتاح Groq على جهازك',
      msgGroqCleared: 'تم مسح المفتاح',
      msgGroqToastSaved: 'تم حفظ إعدادات Groq',
      msgGroqToastCleared: 'تم مسح مفتاح Groq',
      msgGroqTesting: 'جاري اختبار الاتصال بـ Groq...',
      msgGroqOk: 'الاتصال شغال بنجاح ({sec} ثانية) — تم الحفظ',
      msgGroqFail: 'فشل الاتصال: {msg}',
      msgSalarySaved: 'تم حفظ إعدادات الراتب',
      msgJsonExported: 'تم تنزيل النسخة الاحتياطية',
      msgCsvExported: 'تم تصدير ملف CSV',
      msgImportTitle: 'استيراد نسخة احتياطية',
      msgImportBody: 'هيتم استبدال البيانات الحالية بالنسخة المختارة.',
      msgImportOk: 'استبدال البيانات',
      msgImportDone: 'تم استرجاع النسخة الاحتياطية',
      msgResetTitle: 'مسح كل البيانات',
      msgResetBody: 'سيتم حذف جميع الحسابات والمعاملات والإعدادات نهائياً من هذا الجهاز.',
      msgResetOk: 'مسح الكل',
      msgOnboardDone: 'تم إعداد المحفظة بنجاح',

      // Categories
      cat_food: 'أكل وكافيه',
      cat_groceries: 'مقاضي وسوبرماركت',
      cat_transport: 'بنزين ومواصلات',
      cat_bills: 'فواتير واشتراكات',
      cat_shopping: 'تسوق',
      cat_health: 'صحة وصيدلية',
      cat_family: 'بيت وأهل',
      cat_other: 'أخرى',

      // Models
      model_qwen: 'Qwen 3.8 27B (الأسرع — ممتاز للعربي)',
      model_gpt20: 'GPT-OSS 20B (سريع ومتوازن)',
      model_gpt120: 'GPT-OSS 120B (أعلى دقة)',
      model_allam: 'ALLaM 2 7B (عربي خفيف)',

      // CSV headers
      csvDate: 'التاريخ',
      csvType: 'النوع',
      csvAmount: 'المبلغ',
      csvCurrency: 'العملة',
      csvCategory: 'التصنيف',
      csvNote: 'الوصف',
      csvFrom: 'من حساب',
      csvTo: 'إلى حساب',
    },

    en: {
      appName: 'Masrofi',
      appDesc: 'Simple mobile tracker for your expenses and balances from salary day onward.',
      currency: 'AED',
      headerSubDefault: 'Monthly Summary',
      headerSubCycle: 'Since {date}',
      headerSubAccounts: '{n} accounts',
      toggleThemeAria: 'Toggle theme',
      toggleLangAria: 'Switch to Arabic',
      toggleLangBtn: 'ع',
      settingsAria: 'Settings',
      closeAria: 'Close',

      // Dock
      navHome: 'Home',
      navAddExpense: 'Log Expense',
      navAccounts: 'Accounts',

      // Hero
      sinceDate: 'Since {date}',
      newCycleBtn: 'New Cycle',
      netRemainingLabel: 'Net Remaining',
      overSalary: 'Over salary by {amt}',
      pctOfSalary: '{pct}% of salary spent',
      statSpent: 'Spent',
      statLiquid: 'Banks & Cash',
      statCredit: 'Credit Used',

      // Smart bar
      smartPlaceholder: 'Type an expense or paste a bank SMS...',
      smartMicAria: 'Record voice',
      smartStopAria: 'Stop recording',
      smartSendAria: 'Parse & log',
      smartSetupHint: 'Connect a free Groq key for voice & bank SMS parsing',
      smartSetupBtn: 'Set up',

      // Home accounts & banner
      creditOwed: 'Owed {amt}',
      otherCardsTitle: 'Other cards ({n})',
      otherCardsOwed: 'Owed {amt}',
      salaryBannerTitle: 'Salary received? ({amt})',
      salaryBannerSub: 'Payday was on {date}',
      receiveSalaryBtn: 'Receive Salary',
      dismissBtn: 'Dismiss',

      // Breakdown
      breakdownTitle: 'Where your money went',
      batchCategorizeBtn: 'Organize with AI',
      batchCategorizing: 'Organizing...',
      showLess: 'Show less',
      showAllCats: 'Show all categories ({n})',

      // Transactions
      txTitle: 'Transactions',
      scopeCycle: 'This Cycle',
      scopeAll: 'All',
      searchAria: 'Search transactions',
      searchPlaceholder: 'Search by description (AR or EN)...',
      clearSearchAria: 'Clear search',
      filteredBy: 'Filtered by:',
      clearFilter: 'Clear filter',
      emptyFilteredTitle: 'No matching transactions',
      emptyFilteredSub: 'Try clearing the search or filter.',
      emptyDefaultTitle: 'No expenses logged yet',
      emptyDefaultSub: 'Use the smart bar above or tap "Log Expense" below.',
      today: 'Today',
      yesterday: 'Yesterday',
      deletedAccount: 'Deleted account',
      accountFallback: 'Account',
      defaultExpenseNote: 'Expense',
      defaultTransferNote: 'Account transfer',
      payCardNote: 'Pay {name}',
      defaultIncomeNote: 'Added funds',
      monthlySalaryNote: 'Monthly salary',

      // Accounts view
      accountsTitle: 'Your Accounts',
      accountsSummary: 'Liquid: {liquid} · Credit used: {credit}',
      transferPayBtn: 'Transfer / Pay',
      newAccountBtn: 'New Account',
      emptyAccountsTitle: 'No accounts yet',
      emptyAccountsSub: 'Add your bank accounts, cash, or credit cards to get started.',
      banksAndCash: 'Banks & Cash ({n})',
      primaryCredit: 'Primary Credit ({n})',
      rareCards: 'Rarely Used Cards ({n})',
      availOfLimit: '{avail} available of {limit}',
      usedOnCard: 'Used on card',
      noDebt: 'No balance due',
      payBtn: 'Pay',
      typeBank: 'Bank',
      typeCash: 'Cash',
      typeCredit: 'Credit Card',
      typeCreditShort: 'Credit',

      // Expense sheet
      newExpenseTitle: 'New Expense',
      editExpenseTitle: 'Edit Expense',
      howMuchSpent: 'How much did you spend?',
      descLabel: 'Description',
      descOptional: '(Arabic or English — optional)',
      descPlaceholder: 'e.g. Coffee, Uber, Carrefour',
      paidFromLabel: 'Paid from',
      hideOtherCards: 'Hide other cards',
      showOtherCards: '+ Other cards ({n})',
      allAccountsRare: 'All accounts are marked as rarely used below',
      categoryLabel: 'Category',
      dateTimeLabel: 'Date & Time:',
      nowLabel: 'Now',
      txTimeLabel: 'Transaction time',
      saveExpenseBtn: 'Save Expense',
      saveEditBtn: 'Save Changes',
      deleteExpenseBtn: 'Delete Expense',

      // Account sheet
      newAccountTitle: 'New Account',
      editAccountTitle: 'Edit Account',
      accountTypeLabel: 'Type',
      accountNameLabel: 'Account name',
      accountNamePlaceholder: 'e.g. ENBD, ADCB, Cash, Visa',
      currentBalanceLabel: 'Current balance',
      creditUsedLabel: 'Currently used (owed)',
      creditLimitLabel: 'Credit limit',
      optionalTag: '(optional)',
      optionalPlaceholder: 'Optional',
      rareToggleTitle: 'Rarely used card',
      rareToggleDesc: 'Hidden from quick expense chips and grouped under "Other cards".',
      saveAccountBtn: 'Save Account',
      deleteAccountBtn: 'Delete Account',

      // Transfer sheet
      transferSheetTitle: 'Transfer or Add Funds',
      editTxTitle: 'Edit Transaction',
      modeTransfer: 'Transfer / Pay Card',
      modeIncome: 'Add Funds / Income',
      amountLabel: 'Amount',
      fromAccountLabel: 'From account',
      toAccountLabel: 'To account',
      intoAccountLabel: 'Into account',
      noteLabel: 'Note',
      transferNotePlaceholder: 'e.g. Pay Visa, ATM withdrawal, Bonus',
      transferHelper: 'Transfers and card payments move balances without inflating your salary spend.',
      incomeHelper: 'Adding funds or income increases your balance without affecting total spent.',
      submitTransferBtn: 'Confirm',
      deleteTxBtn: 'Delete Transaction',

      // AI Preview sheet
      aiPreviewTitle: 'Review & Log',
      aiLocalBadge: 'Local parser',
      aiGroqBadge: 'Groq · {sec}s',
      aiCommitBtn: 'Save & Log',
      kindExpense: 'Expense',
      kindTransfer: 'Transfer / Pay',
      kindIncome: 'Income',

      // Settings sheet
      settingsTitle: 'Settings',
      groqSectionTitle: 'AI Assistant (Groq)',
      groqKeyLabel: 'Groq API Key',
      groqModelLabel: 'Fast Model',
      saveGroqBtn: 'Save Key',
      testGroqBtn: 'Test Connection',
      groqNoticeSummary: 'Text and account details are sent to Groq',
      groqDataHint: 'Parsing sends your text or bank SMS to Groq with account names, types and IDs. Voice entry sends the recording for transcription, then parses the transcript.',
      groqPrivacyHint: 'Bulk categorization sends expense descriptions, amounts and IDs. Your key authenticates requests and is excluded from backups. Get a key at',
      appearanceSectionTitle: 'Appearance & Language',
      languageLabel: 'Language',
      themeLabel: 'Theme',
      themeAuto: 'Auto',
      themeLight: 'Light',
      themeDark: 'Dark',
      salarySectionTitle: 'Salary & Cycle',
      salaryAmountLabel: 'Monthly salary',
      paydayLabel: 'Payday',
      paydayNone: 'Not set',
      paydayDay: 'Day {d}',
      salaryAccountLabel: 'Salary deposit account',
      firstAvailableAccount: 'First available account',
      cycleInfo: 'Current cycle started {date} · Spent {spent}',
      saveSalaryBtn: 'Save Salary',
      startNewCycleBtn: 'Start New Cycle',
      backupSectionTitle: 'Backup & Data',
      exportJsonBtn: 'Export JSON',
      exportCsvBtn: 'Export CSV',
      importJsonBtn: 'Import Backup',
      resetDataBtn: 'Reset All Data',
      installSectionTitle: 'Install on Mobile',
      installNowBtn: 'Install App Now',
      installHint: 'On Android (Chrome): open menu and tap "Install app" or "Add to Home screen". On iPhone (Safari): tap Share then "Add to Home Screen".',

      // Onboarding
      onboardTitle: 'Quick Wallet Setup',
      onboardSub: 'Enter your current balances in AED so Masrofi tracks your remaining balance accurately from day one.',
      onboardAccountsLabel: 'Your accounts',
      onboardAddRowBtn: '+ Add account',
      onboardRareNote: 'You can add rarely used credit cards anytime from the Accounts tab.',
      onboardSalaryLabel: 'Salary',
      onboardSubmitBtn: 'Start Using Masrofi',
      onboardPlaceholderUsed: 'Used',
      onboardPlaceholderBal: 'Balance',
      starterBank1: 'Bank 1',
      starterBank2: 'Bank 2',
      starterCash: 'Cash',
      starterCredit: 'Primary Credit',

      // Confirm & Toast
      confirmTitle: 'Confirm',
      cancelBtn: 'Cancel',
      confirmBtn: 'Confirm',
      undoBtn: 'Undo',

      // Validation & Messages
      errAmountPositive: 'Enter a valid amount greater than zero',
      errPickAccount: 'Choose an account',
      errAccountName: 'Enter an account name',
      errSameAccount: 'Choose two different accounts',
      errAllAmountsPositive: 'Make sure all amounts are greater than zero',
      errSaveStorage: 'Unable to save data on this device',
      errAddAccountFirst: 'Add an account first in the Accounts tab',
      errGroqInvalidKey: 'Invalid Groq API key — check Settings',
      errSmartNoAmount: 'Could not find an amount — try e.g. "45 coffee cash"',
      errVoiceNeedsKey: 'Add your Groq API key in Settings to enable voice input',
      errVoiceUnsupported: 'Voice recording is not supported in this browser',
      errMicDenied: 'Microphone access denied — allow permission in browser',
      errVoiceEmpty: 'No clear speech detected — please try again',
      errVoiceFailed: 'Transcription failed: {msg}',
      errCategorizeFailed: 'Categorization failed: {msg}',
      errEnterGroqKey: 'Enter your Groq API key first',
      errTimeout: 'Connection timed out',
      errConnFailed: 'Connection failed',
      errInvalidFile: 'Invalid backup file',

      msgNewCycleTitle: 'Start New Salary Cycle',
      msgNewCycleBody: 'The spent counter will reset to zero from now, while all past transactions remain saved in history.',
      msgStartCycleOk: 'Start Cycle',
      msgNewCycleStarted: 'New cycle started',
      msgSalaryAdded: 'Salary added and new cycle started',
      msgExpenseUpdated: 'Expense updated',
      msgExpenseSaved: 'Expense logged',
      msgExpenseUndone: 'Expense undone',
      msgExpenseDeleted: 'Expense deleted',
      msgExpenseRestored: 'Expense restored',
      msgAccountUpdated: 'Account updated',
      msgAccountAdded: 'Account added',
      msgAccountDeleted: 'Account deleted',
      msgDeleteAccountTitle: 'Delete "{name}"',
      msgDeleteAccountLinked: 'This account has {n} linked transactions. Deleting it will remove those transactions too.',
      msgDeleteAccountConfirm: 'Are you sure you want to delete this account?',
      msgTxUpdated: 'Transaction updated',
      msgTransferDone: 'Transfer completed',
      msgIncomeDone: 'Funds added',
      msgTxDeleted: 'Transaction deleted',
      msgTxRestored: 'Transaction restored',
      msgBatchSavedMulti: 'Logged {n} transactions',
      msgBatchSavedOne: 'Transaction logged',
      msgBatchUndone: 'Transactions undone',
      msgBatchCategorized: 'Categorized {n} transactions',
      msgBatchAlreadyCategorized: 'All transactions are already categorized',
      msgGroqSaved: 'Groq API key saved on this device',
      msgGroqCleared: 'API key cleared',
      msgGroqToastSaved: 'Groq settings saved',
      msgGroqToastCleared: 'Groq API key cleared',
      msgGroqTesting: 'Testing connection to Groq...',
      msgGroqOk: 'Connected successfully ({sec}s) — saved',
      msgGroqFail: 'Connection failed: {msg}',
      msgSalarySaved: 'Salary settings saved',
      msgJsonExported: 'Backup JSON downloaded',
      msgCsvExported: 'CSV exported',
      msgImportTitle: 'Import Backup',
      msgImportBody: 'Current data will be replaced with the selected backup.',
      msgImportOk: 'Replace Data',
      msgImportDone: 'Backup restored',
      msgResetTitle: 'Reset All Data',
      msgResetBody: 'All accounts, transactions, and settings will be permanently deleted from this device.',
      msgResetOk: 'Reset Everything',
      msgOnboardDone: 'Wallet setup complete',

      // Categories
      cat_food: 'Food & Cafe',
      cat_groceries: 'Groceries',
      cat_transport: 'Fuel & Transport',
      cat_bills: 'Bills & Subscriptions',
      cat_shopping: 'Shopping',
      cat_health: 'Health & Pharmacy',
      cat_family: 'Home & Family',
      cat_other: 'Other',

      // Models
      model_qwen: 'Qwen 3.8 27B (Fastest — Great for AR/EN)',
      model_gpt20: 'GPT-OSS 20B (Fast & Balanced)',
      model_gpt120: 'GPT-OSS 120B (Highest Accuracy)',
      model_allam: 'ALLaM 2 7B (Lightweight Arabic)',

      // CSV headers
      csvDate: 'Date',
      csvType: 'Type',
      csvAmount: 'Amount',
      csvCurrency: 'Currency',
      csvCategory: 'Category',
      csvNote: 'Description',
      csvFrom: 'From Account',
      csvTo: 'To Account',
    },
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'ar') return saved;
    } catch { /* ignore */ }
    return 'ar';
  }

  let currentLang = getLang();

  function setLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    try {
      localStorage.setItem(LANG_KEY, currentLang);
    } catch { /* ignore */ }
    applyDocLang();
    applyDomTranslations();
    return currentLang;
  }

  function applyDocLang() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('appName');
  }

  function t(key, vars = null) {
    const table = DICT[currentLang] || DICT.ar;
    let str = table[key] ?? DICT.ar[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replaceAll(`{${k}}`, String(v));
      }
    }
    return str;
  }

  function applyDomTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    document.querySelectorAll('[data-lang-pref]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.langPref === currentLang);
    });
  }

  function getLocale() {
    return currentLang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-AE';
  }

  function formatDate(d) {
    return new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'long' }).format(d);
  }

  function formatFullDate(d) {
    return new Intl.DateTimeFormat(getLocale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
  }

  function formatTime(d) {
    return new Intl.DateTimeFormat(getLocale(), { hour: 'numeric', minute: '2-digit' }).format(d);
  }

  function isRtl() {
    return currentLang === 'ar';
  }

  window.MasrofiI18n = {
    getLang,
    setLang,
    t,
    applyDocLang,
    applyDomTranslations,
    formatDate,
    formatFullDate,
    formatTime,
    isRtl,
  };
})();
