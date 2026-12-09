/* ==========================================================================
   مصروفي — AI Assistant (Groq Llama + Whisper) & Local Smart Parser
   ========================================================================== */
(() => {
  'use strict';

  const KEY_STORAGE = 'masrofi.groq.key';
  const MODEL_STORAGE = 'masrofi.groq.model';
  const DEFAULT_MODEL = 'qwen/qwen3.8-27b';
  const GROQ_CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions';
  const GROQ_AUDIO_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';

  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

  const MODELS = [
    { id: 'qwen/qwen3.8-27b', labelKey: 'model_qwen', label: 'Qwen 3.8 27B' },
    { id: 'openai/gpt-oss-20b', labelKey: 'model_gpt20', label: 'GPT-OSS 20B' },
    { id: 'openai/gpt-oss-120b', labelKey: 'model_gpt120', label: 'GPT-OSS 120B' },
    { id: 'allam-2-7b', labelKey: 'model_allam', label: 'ALLaM 2 7B' },
  ];

  const CATEGORIES = [
    { id: 'food', label: 'أكل وكافيه', colorVar: '--cat-food' },
    { id: 'groceries', label: 'مقاضي وسوبرماركت', colorVar: '--cat-groceries' },
    { id: 'transport', label: 'بنزين ومواصلات', colorVar: '--cat-transport' },
    { id: 'bills', label: 'فواتير واشتراكات', colorVar: '--cat-bills' },
    { id: 'shopping', label: 'تسوق', colorVar: '--cat-shopping' },
    { id: 'health', label: 'صحة وصيدلية', colorVar: '--cat-health' },
    { id: 'family', label: 'بيت وأهل', colorVar: '--cat-family' },
    { id: 'other', label: 'أخرى', colorVar: '--cat-other' },
  ];

  const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const tr = (key, fallback) => (window.MasrofiI18n ? window.MasrofiI18n.t(key) : fallback);

  function getCategories() {
    return CATEGORIES.map((c) => ({ ...c, label: tr(`cat_${c.id}`, c.label) }));
  }

  function getModels() {
    return MODELS.map((m) => ({ ...m, label: tr(m.labelKey, m.label) }));
  }

  const CATEGORY_KEYWORDS = [
    {
      id: 'groceries',
      words: [
        'carrefour', 'lulu', 'spinneys', 'viva', 'choithrams', 'waitrose', 'union coop',
        'west zone', 'geant', 'almaaya', 'baqala', 'grocery', 'groceries', 'supermarket',
        'كارفور', 'لولو', 'سبينس', 'فيفا', 'سوبرماركت', 'سوبر ماركت', 'مقاضي', 'بقالة',
        'بقاله', 'طلبات البيت', 'خضار', 'فاكهة', 'لحمة', 'فراخ', 'عيش', 'مخبز',
      ],
    },
    {
      id: 'food',
      words: [
        'coffee', 'starbucks', 'costa', 'tim hortons', 'nero', 'cafe', 'restaurant',
        'talabat', 'deliveroo', 'noon food', 'careem food', 'mcdonald', 'kfc', 'hardees',
        'burger', 'pizza', 'shawarma', 'albaik', 'lunch', 'dinner', 'breakfast',
        'قهوة', 'قهوه', 'كافيه', 'ستاربكس', 'كوستا', 'فطار', 'غدا', 'غداء', 'عشا', 'عشاء',
        'مطعم', 'أكل', 'اكل', 'شاورما', 'بيتزا', 'برجر', 'طلبات', 'ديليفرو', 'حلا', 'عصير',
      ],
    },
    {
      id: 'transport',
      words: [
        'adnoc', 'enoc', 'eppco', 'emarat', 'salik', 'rta', 'nol', 'uber', 'careem',
        'hala', 'taxi', 'parking', 'mparking', 'petrol', 'fuel', 'gas', 'metro', 'bus',
        'بنزين', 'أدنوك', 'ادنوك', 'اينوك', 'سالك', 'نول', 'مواصلات', 'أوبر', 'اوبر',
        'كريم', 'تاكسي', 'باركنج', 'مواقف', 'مترو', 'باص', 'توصيلة', 'صيانة سيارة', 'غسيل سيارة',
      ],
    },
    {
      id: 'bills',
      words: [
        'dewa', 'fewa', 'sewa', 'addc', 'etisalat', 'e&', 'du ', 'virgin mobile',
        'netflix', 'spotify', 'apple', 'icloud', 'youtube', 'shahid', 'osn', 'rent',
        'internet', 'wifi', 'electricity', 'water', 'bill', 'subscription',
        'ديوا', 'اتصالات', 'دو ', 'نتفليكس', 'سبوتيفاي', 'شاهد', 'فاتورة', 'فواتير',
        'إيجار', 'ايجار', 'كهربا', 'كهرباء', 'مياه', 'ميه', 'نت', 'إنترنت', 'اشتراك', 'شحن رصيد',
      ],
    },
    {
      id: 'shopping',
      words: [
        'amazon', 'noon', 'namshi', 'shein', 'zara', 'h&m', 'ikea', 'centrepoint',
        'max', 'splash', 'nike', 'adidas', 'mall', 'sharaf', 'virgin megastore',
        'أمازون', 'امازون', 'نون', 'نمشي', 'شي إن', 'زارا', 'ايكيا', 'ملابس', 'لبس',
        'شوز', 'تسوق', 'مول', 'هدوم', 'عطر', 'ساعة', 'اكسسوار',
      ],
    },
    {
      id: 'health',
      words: [
        'pharmacy', 'life pharmacy', 'aster', 'medcare', 'nmc', 'mediclinic', 'clinic',
        'hospital', 'doctor', 'dental', 'gym', 'fitness', 'medicine',
        'صيدلية', 'صيدليه', 'دواء', 'علاج', 'دكتور', 'عيادة', 'مستشفى', 'تحاليل',
        'أشعة', 'اسنان', 'أسنان', 'جيم', 'نادي', 'فيتامين',
      ],
    },
    {
      id: 'family',
      words: [
        'family', 'school', 'tuition', 'nursery', 'gift', 'charity', 'zakat', 'mama', 'baba',
        'أهلي', 'اهلي', 'البيت', 'الأسرة', 'الاسرة', 'مدرسة', 'حضانة', 'هدية', 'هديه',
        'صدقة', 'زكاة', 'تحويل لمصر', 'تحويل للأهل', 'ماما', 'بابا', 'ولاد',
      ],
    },
  ];

  function normalizeDigits(str) {
    return String(str || '')
      .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
  }

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function getCategory(id) {
    const base = CATEGORY_MAP[id] || CATEGORY_MAP.other;
    return { ...base, label: tr(`cat_${base.id}`, base.label) };
  }

  function inferCategoryLocal(note) {
    const raw = ` ${String(note || '').toLowerCase()} `;
    if (!raw.trim()) return 'other';
    for (const group of CATEGORY_KEYWORDS) {
      for (const kw of group.words) {
        if (raw.includes(kw)) return group.id;
      }
    }
    return 'other';
  }

  /* ===== Groq Credentials (stored outside app backup state) ===== */
  function getKey() {
    try {
      return localStorage.getItem(KEY_STORAGE) || '';
    } catch {
      return '';
    }
  }

  function setKey(k) {
    try {
      const clean = String(k || '').trim();
      if (clean) localStorage.setItem(KEY_STORAGE, clean);
      else localStorage.removeItem(KEY_STORAGE);
    } catch { /* ignore */ }
  }

  function getModel() {
    try {
      const saved = localStorage.getItem(MODEL_STORAGE);
      return MODELS.some((m) => m.id === saved) ? saved : DEFAULT_MODEL;
    } catch {
      return DEFAULT_MODEL;
    }
  }

  function setModel(m) {
    try {
      const clean = String(m || '').trim() || DEFAULT_MODEL;
      localStorage.setItem(MODEL_STORAGE, clean);
    } catch { /* ignore */ }
  }

  function hasKey() {
    return Boolean(getKey().trim());
  }

  /* ===== Account Matching Helpers ===== */
  function defaultAccountFor(accounts, lastAccountId) {
    return (
      accounts.find((a) => a.id === lastAccountId)
      || accounts.find((a) => !a.rare)
      || accounts[0]
      || null
    );
  }

  function matchAccountFromText(clause, accounts, lastAccountId, allowDefault = true) {
    const lower = clause.toLowerCase();
    // 1. Exact or longest substring match on account names
    const sorted = [...accounts].sort((a, b) => b.name.length - a.name.length);
    for (const acc of sorted) {
      if (acc.name && lower.includes(acc.name.toLowerCase())) return acc;
    }
    // 2. Type keywords
    if (/كاش|نقدي|\bcash\b/.test(lower)) {
      const cash = accounts.find((a) => a.type === 'cash');
      if (cash) return cash;
    }
    if (/كريدت|فيزا|ماستر|بطاقة ائتمان|\bcredit\b|\bvisa\b|\bmastercard\b|\bcard\b/.test(lower)) {
      const card = accounts.find((a) => a.type === 'credit' && !a.rare)
        || accounts.find((a) => a.type === 'credit');
      if (card) return card;
    }
    if (/بنك|حساب|ديبت|تحويل|\bbank\b|\bdebit\b/.test(lower)) {
      const bank = accounts.find((a) => a.type === 'bank');
      if (bank) return bank;
    }
    return allowDefault ? defaultAccountFor(accounts, lastAccountId) : null;
  }

  function sanitizeParsedItems(rawItems, accounts, lastAccountId) {
    if (!Array.isArray(rawItems) || !accounts.length) return [];
    const accIds = new Set(accounts.map((a) => a.id));
    const fallbackAcc = defaultAccountFor(accounts, lastAccountId);
    const out = [];

    for (const item of rawItems) {
      if (!item || typeof item !== 'object') continue;
      const amt = round2(Number(normalizeDigits(String(item.amount ?? '')).replace(/[^\d.-]/g, '')));
      if (!(amt > 0)) continue;

      let kind = item.kind === 'transfer' || item.kind === 'income' ? item.kind : 'expense';
      let accountId = accIds.has(item.accountId) ? item.accountId : (fallbackAcc?.id || accounts[0].id);
      let toAccountId = item.toAccountId && accIds.has(item.toAccountId) ? item.toAccountId : null;

      if (kind === 'transfer') {
        if (!toAccountId || toAccountId === accountId) {
          const alt = accounts.find((a) => a.id !== accountId && a.type === 'credit')
            || accounts.find((a) => a.id !== accountId);
          if (alt) toAccountId = alt.id;
          else kind = 'expense';
        }
      } else {
        toAccountId = null;
      }

      const note = String(item.note || '').trim().slice(0, 80);
      let category = CATEGORY_MAP[item.category] ? item.category : inferCategoryLocal(note);
      if (kind !== 'expense') category = 'other';

      out.push({
        kind,
        amount: amt,
        note: note || (kind === 'transfer' ? 'تحويل' : kind === 'income' ? 'إضافة رصيد' : 'مصروف'),
        accountId,
        toAccountId,
        category,
      });
    }
    return out;
  }

  const NUMBER = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?`;
  const CURRENCY = String.raw`(?:AED|DHS?|درهم|د\.?\s?إ\.?)`;
  const bankAlert = /\b(?:debited|credited|ending|balance|available credit|card purchase|card\s+[x*]*\d+)\b|رصيد|المنتهي|بطاق\S*\s+[*x]*\d|تم (?:خصم|إيداع)/i;

  function transactionAmount(clause) {
    if (!bankAlert.test(clause)) return clause.match(new RegExp(NUMBER))?.[0];
    // Remove balance fields even when they precede the transaction amount.
    const detail = clause.replace(new RegExp(
      String.raw`(?:available\s+(?:balance|credit)|(?:current\s+)?balance|(?:avl\.?\s*)?bal\b\.?|(?:ال)?رصيد(?:ك|\s+المتاح)?)\s*(?:is|هو)?\s*[:=]?\s*(?:${CURRENCY}\s*)?${NUMBER}(?:\s*${CURRENCY})?`, 'gi'), ' ');
    const marked = detail.match(new RegExp(`${CURRENCY}\\s*(${NUMBER})`, 'i'))
      || detail.match(new RegExp(`(${NUMBER})\\s*${CURRENCY}`, 'i'));
    return marked?.[1];
  }

  function splitPurchases(line) {
    if (bankAlert.test(line)) return [line];
    const parts = line.split(/\s+و\s*(?=[\p{L}\d])/u);
    const clauses = [];
    let current = parts.shift();
    for (const part of parts) {
      if (/\d/.test(current) && /\d/.test(part)) {
        clauses.push(current);
        current = part;
      } else {
        current += ' و' + part;
      }
    }
    return [...clauses, current];
  }

  /* ===== Local Smart Parser Fallback (Offline / No API Key) ===== */
  function parseLocally(text, accounts, lastAccountId) {
    const t0 = performance.now();
    const normalized = normalizeDigits(text).replace(/٫/g, '.').replace(/٬/g, ',').trim();
    if (!normalized || !accounts.length) {
      return { items: [], source: 'local', elapsedMs: Math.round(performance.now() - t0) };
    }

    // Split multi-item entries on newlines, " + ", or " و " followed by text/digits
    const clauses = normalized
      .split(/\r?\n+|\s*\+\s*/g)
      .flatMap(splitPurchases)
      .map((s) => s.trim())
      .filter(Boolean);

    const items = [];
    for (const clause of clauses) {
      // Match numbers like 1,200.50 or 280.5 or 35
      const amountText = transactionAmount(clause);
      if (!amountText) continue;
      const amt = round2(Number(amountText.replace(/,/g, '')));
      if (!(amt > 0)) continue;

      const lower = clause.toLowerCase();
      const isTransfer = /سداد|تسديد|تحويل|حولت|حوّلت|سحب atm|pay card|transfer/.test(lower);
      const isIncome = !isTransfer && /استلمت|نزل الراتب|مرتب|مكافأة|مكافاه|إيداع|credited|refund|cashback|salary|received/.test(lower);

      let kind = 'expense';
      let account = matchAccountFromText(clause, accounts, lastAccountId);
      let toAccount = null;

      if (isTransfer) {
        if (accounts.length < 2) continue;
        kind = 'transfer';
        const direction = lower.match(/(?:من\s+|\bfrom\s+|\btransfer\s+|تحويل\s+|حوّ?لت\s+)(.+?)\s+(?:[إا]لى\s+|لـ?\s*|\bto\s+)(.+)/);
        if (direction) {
          account = matchAccountFromText(direction[1], accounts, null, false);
          toAccount = matchAccountFromText(direction[2], accounts, null, false);
          if (!account || !toAccount || account.id === toAccount.id) continue;
        } else {
          const withdrawal = /سحب atm/i.test(lower);
          if (!withdrawal && !/سداد|تسديد|pay card/.test(lower)) continue;
          const destinationType = withdrawal ? 'cash' : 'credit';
          const sources = accounts.filter((a) => a.type === 'bank' || (!withdrawal && a.type === 'cash'));
          const destinations = accounts.filter((a) => a.type === destinationType);
          account = matchAccountFromText(lower, sources, null, false) || sources[0];
          toAccount = matchAccountFromText(lower, destinations, null, false) || destinations[0];
          if (!account || !toAccount) continue;
        }
      } else if (isIncome) {
        kind = 'income';
      }

      // Build concise note
      let note = clause
        .replace(amountText, ' ')
        .replace(/\b(aed|dhs|dirhams?|in|at|on|from|using|by|with)\b/gi, ' ')
        .replace(/(?:درهم|د\.إ|دفعت|صرفت|بـ|من|على|في|عشان)/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (!note) {
        note = kind === 'transfer' ? `سداد ${toAccount?.name || ''}`.trim() : 'مصروف';
      }

      const category = kind === 'expense' ? inferCategoryLocal(`${clause} ${note}`) : 'other';
      items.push({
        kind,
        amount: amt,
        note: note.slice(0, 80),
        accountId: account?.id || accounts[0].id,
        toAccountId: toAccount?.id || null,
        category,
      });
    }

    return {
      items: sanitizeParsedItems(items, accounts, lastAccountId),
      source: 'local',
      elapsedMs: Math.round(performance.now() - t0),
    };
  }

  /* ===== Groq API Calls ===== */
  function extractJsonObject(raw) {
    let text = String(raw || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) text = text.slice(start, end + 1);
    return JSON.parse(text || '{}');
  }

  async function groqChatJson({ apiKey, model, systemPrompt, userPrompt, temperature = 0.1, maxTokens = 1024 }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(GROQ_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature,
          max_tokens: maxTokens,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error?.message || `HTTP ${res.status}`;
        throw new Error(msg);
      }
      const content = data?.choices?.[0]?.message?.content || '{}';
      return extractJsonObject(content);
    } finally {
      clearTimeout(timer);
    }
  }

  async function parseWithGroq(text, accounts, lastAccountId) {
    const apiKey = getKey().trim();
    const model = getModel();
    if (!apiKey) throw new Error('NO_KEY');

    const t0 = performance.now();
    const accList = accounts.map((a) => ({
      id: a.id,
      name: a.name,
      type: a.type,
      rare: Boolean(a.rare),
    }));
    const catList = CATEGORIES.map((c) => `${c.id} (${c.label})`).join(', ');

    const systemPrompt = [
      'You are a fast personal-finance parser for a UAE user (currency AED / د.إ).',
      'Input may be Egyptian Arabic, Gulf Arabic, English, mixed slang, voice transcript, or a UAE bank SMS alert (ENBD, ADCB, FAB, DIB, Mashreq, Wio).',
      'Accounts available (use exact account id): ' + JSON.stringify(accList),
      'Default accountId if unspecified: ' + JSON.stringify(defaultAccountFor(accounts, lastAccountId)?.id || ''),
      'Allowed expense categories: ' + catList,
      'Return ONLY valid JSON: {"items":[{"kind":"expense"|"transfer"|"income","amount":number,"note":string,"accountId":string,"toAccountId":string|null,"category":string}]}.',
      'Rules:',
      '- Split multiple purchases in one message into separate items.',
      '- Credit card payments / ATM withdrawals / bank-to-bank moves => kind="transfer" with accountId (source) and toAccountId (destination).',
      '- Salary / refund / money received => kind="income".',
      '- Clean merchant/description in natural Arabic or English (e.g. "ADNOC Distribution", "قهوة", "كارفور").',
      '- Match account names or types (cash->cash, credit/card/visa->credit, bank->bank). Never invent IDs.',
    ].join('\n');

    const parsed = await groqChatJson({
      apiKey,
      model,
      systemPrompt,
      userPrompt: String(text || '').trim(),
    });

    const items = sanitizeParsedItems(parsed?.items, accounts, lastAccountId);
    return {
      items,
      source: 'groq',
      model,
      elapsedMs: Math.round(performance.now() - t0),
    };
  }

  async function categorizeBatchWithGroq(expenses) {
    const apiKey = getKey().trim();
    const model = getModel();
    if (!apiKey) throw new Error('NO_KEY');

    const slice = expenses.slice(0, 40).map((e) => ({
      id: e.id,
      note: e.note || 'مصروف',
      amount: e.amount,
    }));
    if (!slice.length) return {};

    const catList = CATEGORIES.map((c) => `${c.id} (${c.label})`).join(', ');
    const systemPrompt = [
      'Classify each expense into one of these category IDs: ' + catList,
      'Return ONLY valid JSON: {"categories":{"<id>":"<categoryId>"}}.',
    ].join('\n');

    const parsed = await groqChatJson({
      apiKey,
      model,
      systemPrompt,
      userPrompt: JSON.stringify(slice),
      maxTokens: 700,
    });

    const result = {};
    const map = parsed?.categories || {};
    for (const [id, cat] of Object.entries(map)) {
      if (CATEGORY_MAP[cat]) result[id] = cat;
    }
    return result;
  }

  async function transcribeAudioWithGroq(audioBlob) {
    const apiKey = getKey().trim();
    if (!apiKey) throw new Error('NO_KEY');

    const ext = audioBlob.type.includes('mp4') ? 'mp4' : audioBlob.type.includes('ogg') ? 'ogg' : 'webm';
    const form = new FormData();
    form.append('file', audioBlob, `voice.${ext}`);
    form.append('model', 'whisper-large-v3-turbo');
    form.append('response_format', 'json');
    form.append('prompt', 'مصروفات بالدرهم الإماراتي: كارفور، أدنوك، سالك، طلبات، نون، قهوة، فطار، كاش، كريدت، بنك، سداد، فيزا.');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(GROQ_AUDIO_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form,
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      return String(data?.text || '').trim();
    } finally {
      clearTimeout(timer);
    }
  }

  async function testGroqConnection(apiKey, model) {
    const key = String(apiKey || getKey()).trim();
    const mod = String(model || getModel()).trim() || DEFAULT_MODEL;
    if (!key) return { ok: false, error: tr('errEnterGroqKey', 'أدخل مفتاح Groq أولاً') };

    const t0 = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(GROQ_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: mod,
          max_tokens: 64,
          temperature: 0,
          messages: [{ role: 'user', content: 'Reply with OK' }],
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data?.error?.message || `HTTP ${res.status}` };
      }
      return { ok: true, elapsedMs: Math.round(performance.now() - t0), model: mod };
    } catch (err) {
      return {
        ok: false,
        error: err?.name === 'AbortError'
          ? tr('errTimeout', 'انتهت مهلة الاتصال')
          : (err?.message || tr('errConnFailed', 'فشل الاتصال')),
      };
    } finally {
      clearTimeout(timer);
    }
  }

  /* ===== Browser Voice Recorder ===== */
  function pickAudioMime() {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported?.(mime)) return mime;
    }
    return '';
  }

  function createVoiceRecorder() {
    let stream = null;
    let recorder = null;
    let chunks = [];

    return {
      isSupported() {
        return Boolean(navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined');
      },
      async start() {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mimeType = pickAudioMime();
        recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        chunks = [];
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        recorder.start();
      },
      stop() {
        return new Promise((resolve, reject) => {
          if (!recorder || recorder.state === 'inactive') {
            stream?.getTracks().forEach((t) => t.stop());
            return reject(new Error('NOT_RECORDING'));
          }
          recorder.onstop = () => {
            const type = recorder.mimeType || 'audio/webm';
            const blob = new Blob(chunks, { type });
            stream?.getTracks().forEach((t) => t.stop());
            stream = null;
            recorder = null;
            resolve(blob);
          };
          recorder.onerror = (e) => {
            stream?.getTracks().forEach((t) => t.stop());
            stream = null;
            recorder = null;
            reject(e?.error || new Error('RECORDER_ERROR'));
          };
          recorder.stop();
        });
      },
      cancel() {
        try {
          if (recorder && recorder.state !== 'inactive') recorder.stop();
        } catch { /* ignore */ }
        stream?.getTracks().forEach((t) => t.stop());
        stream = null;
        recorder = null;
      },
    };
  }

  window.MasrofiAI = {
    MODELS,
    CATEGORIES,
    DEFAULT_MODEL,
    getModels,
    getCategories,
    getKey,
    setKey,
    getModel,
    setModel,
    hasKey,
    getCategory,
    inferCategoryLocal,
    parseWithGroq,
    parseLocally,
    categorizeBatchWithGroq,
    transcribeAudioWithGroq,
    testGroqConnection,
    createVoiceRecorder,
  };
})();
