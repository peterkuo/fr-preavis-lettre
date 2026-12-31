'use strict';

const el = id => document.getElementById(id);
const LANG_STORAGE_KEY = 'fr-preavis-lettre.language';
const STATE_STORAGE_KEY = 'fr-preavis-lettre.state.v1';
const SCHEMA_VERSION = 1;

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let undoSnapshot = null;

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
  toastUndo.hidden = true;
  undoSnapshot = null;
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.undo) {
    undoSnapshot = options.undo;
    toastUndo.hidden = false;
  } else {
    undoSnapshot = null;
    toastUndo.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  const durationMs = options.durationMs ?? (options.undo ? 4200 : 1800);
  toastTimer = setTimeout(hideToast, durationMs);
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_STORAGE_KEY)); } catch {}

el('version').textContent = (typeof RELEASE === 'string' ? RELEASE : 'v001') + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

// --- French Law (Loi n° 89-462 du 6 juillet 1989, Loi Alur & Décret 2023-822) ---
const MOTIFS = {
  none: {
    months: 3,
    proofFr: 'Aucun justificatif requis.',
    proofEn: 'No proof required.',
    clauseFr: ''
  },
  zone_tendue: {
    months: 1,
    proofFr: 'Copie du décret / justificatif attestant que la commune figure en zone tendue (art. 15 I al. 2).',
    proofEn: 'Proof/reference that the municipality is classified as Zone Tendue (Art. 15 I para. 2).',
    clauseFr: 'Le logement étant situé en zone tendue (décret n° 2013-392 modifié par le décret n° 2023-822), ce congé bénéficie du délai de préavis réduit à un (1) mois en application de l’article 15 I de la loi n° 89-462 du 6 juillet 1989. Vous trouverez ci-joint le justificatif correspondant.'
  },
  first_job: {
    months: 1,
    proofFr: 'Contrat de travail ou attestation d’employeur mentionnant le premier emploi (art. 15 I 2°).',
    proofEn: 'Employment contract or employer letter proving your first job (Art. 15 I 2°).',
    clauseFr: 'En raison de l’obtention de mon premier emploi, je bénéficie du délai de préavis réduit à un (1) mois conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989. Vous trouverez ci-joint le justificatif correspondant.'
  },
  transfer: {
    months: 1,
    proofFr: 'Lettre ou avenant de mutation professionnelle de l’employeur (art. 15 I 1°).',
    proofEn: 'Employer transfer letter or contract amendment (Art. 15 I 1°).',
    clauseFr: 'En raison d’une mutation professionnelle, je bénéficie du délai de préavis réduit à un (1) mois conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989. Vous trouverez ci-joint l’attestation correspondante.'
  },
  job_loss: {
    months: 1,
    proofFr: 'Lettre de licenciement, fin de CDD ou convention de rupture conventionnelle homologuée (hors démission) (art. 15 I 3°).',
    proofEn: 'Termination letter, end of fixed-term contract, or rupture conventionnelle (voluntary resignation excluded).',
    clauseFr: 'À la suite d’une perte d’emploi, je bénéficie du délai de préavis réduit à un (1) mois conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989. Vous trouverez ci-joint le justificatif correspondant.'
  },
  new_job: {
    months: 1,
    proofFr: 'Justificatif de la perte d’emploi précédente et du nouveau contrat de travail (art. 15 I 4°).',
    proofEn: 'Proof of prior job loss plus new employment contract during the same lease (Art. 15 I 4°).',
    clauseFr: 'En raison d’un nouvel emploi consécutif à une perte d’emploi, je bénéficie du délai de préavis réduit à un (1) mois conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989. Vous trouverez ci-joint les justificatifs correspondants.'
  },
  health: {
    months: 1,
    proofFr: 'Certificat médical constatant que l’état de santé justifie un changement de domicile (art. 15 I 5°).',
    proofEn: 'Medical certificate stating that your health condition requires moving (Art. 15 I 5°).',
    clauseFr: 'Mon état de santé justifiant un changement de domicile, je bénéficie du délai de préavis réduit à un (1) mois conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989. Vous trouverez ci-joint le certificat médical correspondant.'
  },
  rsa_aah: {
    months: 1,
    proofFr: 'Attestation CAF/MSA récente confirmant le versement du RSA ou de l’AAH (art. 15 I 6°/7°).',
    proofEn: 'Recent CAF/MSA certificate showing active RSA or AAH benefits (Art. 15 I 6°/7°).',
    clauseFr: 'Étant bénéficiaire du RSA ou de l’AAH, je bénéficie du délai de préavis réduit à un (1) mois conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989. Vous trouverez ci-joint l’attestation correspondante.'
  },
  social_housing: {
    months: 1,
    proofFr: 'Décision d’attribution d’un logement social visé à l’art. L. 831-1 du CCH (art. 15 I 8°).',
    proofEn: 'Official social housing allocation notice (Art. 15 I 8°).',
    clauseFr: 'En raison de l’attribution d’un logement social (art. L. 831-1 du CCH), je bénéficie du délai de préavis réduit à un (1) mois conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989. Vous trouverez ci-joint la décision d’attribution.'
  },
  violence: {
    months: 1,
    proofFr: 'Copie de l’ordonnance de protection ou de la condamnation pénale (art. 15 I al. 2 bis).',
    proofEn: 'Copy of protection order or criminal conviction (Art. 15 I).',
    clauseFr: 'Conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989, je bénéficie du délai de préavis réduit à un (1) mois et vous joins le justificatif requis.'
  }
};

// Built-in shortlist of major Zone Tendue cities (Décret n° 2013-392 & Décret n° 2023-822)
const ZONE_TENDUE_CITIES = new Set([
  'paris', 'boulogne-billancourt', 'neuilly-sur-seine', 'levallois-perret', 'issy-les-moulineaux',
  'clichy', 'nanterre', 'courbevoie', 'puteaux', 'asnieres-sur-seine', 'colombes', 'montrouge',
  'saint-denis', 'montreuil', 'aubervilliers', 'bobigny', 'pantin', 'bagnolet', 'vincennes',
  'creteil', 'vitry-sur-seine', 'ivry-sur-seine', 'saint-maur-des-fosses', 'champigny-sur-marne',
  'versailles', 'saint-germain-en-laye', 'cergy', 'pontoise', 'argenteuil', 'evry', 'evry-courcouronnes',
  'massy', 'palaiseau', 'meaux', 'melun', 'lyon', 'villeurbanne', 'venissieux', 'caluire-et-cuire',
  'vaulx-en-velin', 'bron', 'marseille', 'aix-en-provence', 'aubagne', 'cassis', 'la ciotat',
  'toulouse', 'blagnac', 'colomiers', 'tournefeuille', 'nice', 'cannes', 'antibes', 'cagnes-sur-mer',
  'menton', 'saint-laurent-du-var', 'nantes', 'saint-herblain', 'reze', 'orvault', 'strasbourg',
  'schiltigheim', 'illkirch-graffenstaden', 'montpellier', 'castelnau-le-lez', 'lattes', 'sete',
  'bordeaux', 'merignac', 'pessac', 'talence', 'begles', 'arcachon', 'lille', 'villeneuve-d-ascq',
  'roubaix', 'tourcoing', 'marcq-en-baroeul', 'lambersart', 'rennes', 'saint-malo', 'grenoble',
  'saint-martin-d-heres', 'echirolles', 'toulon', 'la seyne-sur-mer', 'hyeres', 'frejus',
  'saint-raphael', 'annecy', 'annemasse', 'thonon-les-bains', 'chambery', 'aix-les-bains',
  'bayonne', 'biarritz', 'anglet', 'saint-jean-de-luz', 'la rochelle', 'ajaccio', 'bastia',
  'porto-vecchio', 'vannes', 'lorient', 'quimper', 'caen', 'rouen', 'le havre', 'reims', 'dijon',
  'besancon', 'clermont-ferrand', 'orleans', 'tours', 'angers', 'metz', 'nancy', 'perpignan',
  'nimes', 'avignon', 'arles'
]);

const normalizeCity = str => String(str || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[’']/g, '-')
  .trim();

function checkZoneTendue(query) {
  const clean = normalizeCity(query);
  if (!clean) return 'empty';
  const cpMatch = /\b(\d{5})\b/.exec(clean);
  if (cpMatch) {
    const dept = cpMatch[1].slice(0, 2);
    if (['75', '92', '93', '94'].includes(dept)) return 'yes';
  }
  const tokens = clean.replace(/\b\d{5}\b/g, '').trim();
  if (tokens) {
    for (const city of ZONE_TENDUE_CITIES) {
      if (tokens === city || tokens.includes(city)) return 'yes';
    }
  }
  return 'unknown';
}

function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseISODate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const check = new Date(y, mo - 1, d);
  if (check.getFullYear() !== y || check.getMonth() !== mo - 1 || check.getDate() !== d) return null;
  return { y, m: mo, d };
}

function formatISODate(y, m, d) {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function addMonthsDateToDate(isoStr, months) {
  const p = parseISODate(isoStr);
  if (!p) return '';
  const total = p.y * 12 + (p.m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const lastDay = new Date(ny, nm, 0).getDate();
  return formatISODate(ny, nm, Math.min(p.d, lastDay));
}

function subtractBusinessDays(isoStr, days) {
  const p = parseISODate(isoStr);
  if (!p) return '';
  const cur = new Date(p.y, p.m - 1, p.d);
  let left = days;
  while (left > 0) {
    cur.setDate(cur.getDate() - 1);
    const wd = cur.getDay();
    if (wd !== 0 && wd !== 6) left--;
  }
  return formatISODate(cur.getFullYear(), cur.getMonth() + 1, cur.getDate());
}

function displayDate(isoStr, langCode) {
  const p = parseISODate(isoStr);
  if (!p) return '—';
  const dt = new Date(p.y, p.m - 1, p.d);
  try {
    return new Intl.DateTimeFormat(langCode === 'fr' ? 'fr-FR' : 'en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(dt);
  } catch {
    return isoStr;
  }
}

function defaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    bail: 'vide',
    motif: 'none',
    mode: 'lrar',
    receiptDate: todayISO(3),
    zoneQuery: '',
    tenantName: '',
    coTenantName: '',
    propertyAddr: '',
    propertyCity: '',
    landlordName: '',
    landlordAddr: '',
    landlordCity: '',
    leaseDate: '',
    keysDate: '',
    salutation: 'Madame, Monsieur,'
  };
}

let state = defaultState();

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const base = defaultState();
        state = {
          ...base,
          bail: parsed.bail === 'meuble' ? 'meuble' : 'vide',
          motif: Object.hasOwn(MOTIFS, parsed.motif) ? parsed.motif : 'none',
          mode: ['lrar', 'main', 'huissier'].includes(parsed.mode) ? parsed.mode : 'lrar',
          receiptDate: parseISODate(parsed.receiptDate) ? parsed.receiptDate : base.receiptDate,
          zoneQuery: typeof parsed.zoneQuery === 'string' ? parsed.zoneQuery : '',
          tenantName: typeof parsed.tenantName === 'string' ? parsed.tenantName : '',
          coTenantName: typeof parsed.coTenantName === 'string' ? parsed.coTenantName : '',
          propertyAddr: typeof parsed.propertyAddr === 'string' ? parsed.propertyAddr : '',
          propertyCity: typeof parsed.propertyCity === 'string' ? parsed.propertyCity : '',
          landlordName: typeof parsed.landlordName === 'string' ? parsed.landlordName : '',
          landlordAddr: typeof parsed.landlordAddr === 'string' ? parsed.landlordAddr : '',
          landlordCity: typeof parsed.landlordCity === 'string' ? parsed.landlordCity : '',
          leaseDate: parseISODate(parsed.leaseDate) ? parsed.leaseDate : '',
          keysDate: parseISODate(parsed.keysDate) ? parsed.keysDate : '',
          salutation: ['Madame, Monsieur,', 'Madame,', 'Monsieur,'].includes(parsed.salutation)
            ? parsed.salutation : 'Madame, Monsieur,'
        };
      }
    }
  } catch {
    state = defaultState();
  }

  // Optional non-personal deep-link overrides (#bail=vide&motif=zone_tendue&mode=lrar)
  if (location.hash && location.hash.length > 1) {
    const hp = new URLSearchParams(location.hash.slice(1));
    const b = hp.get('bail');
    const m = hp.get('motif');
    const md = hp.get('mode');
    if (b === 'vide' || b === 'meuble') state.bail = b;
    if (m && Object.hasOwn(MOTIFS, m)) state.motif = m;
    if (md && ['lrar', 'main', 'huissier'].includes(md)) state.mode = md;
  }
}

function saveState() {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function computeNotice() {
  if (state.bail === 'meuble') {
    return {
      months: 1,
      article: 'Art. 25-8 · Loi 89-462',
      motifKey: 'meuble',
      endDate: addMonthsDateToDate(state.receiptDate, 1)
    };
  }
  const m = MOTIFS[state.motif] || MOTIFS.none;
  return {
    months: m.months,
    article: 'Art. 15 I · Loi 89-462',
    motifKey: state.motif,
    endDate: addMonthsDateToDate(state.receiptDate, m.months)
  };
}

function extractCityName(cityLine) {
  const cleaned = String(cityLine || '').replace(/\b\d{5}\b/g, '').trim();
  return cleaned || '[Ville]';
}

function buildLetterText() {
  const notice = computeNotice();
  const monthsWords = notice.months === 1 ? '1 mois' : '3 mois';
  const tenant = state.tenantName.trim() || '[Prénom Nom du locataire]';
  const coTenant = state.coTenantName.trim();
  const senderNames = coTenant ? `${tenant}\n${coTenant}` : tenant;
  const propAddr = state.propertyAddr.trim() || '[Adresse du logement loué]';
  const propCity = state.propertyCity.trim() || '[Code postal et Ville]';
  const landlord = state.landlordName.trim() || '[Nom du bailleur ou de l’agence]';
  const landlordAddr = state.landlordAddr.trim() || '[Adresse du bailleur]';
  const landlordCity = state.landlordCity.trim() || '[Code postal et Ville]';
  const cityOnly = extractCityName(state.propertyCity);
  const todayFormatted = displayDate(todayISO(0), 'fr');

  const deliveryHeading = state.mode === 'main'
    ? 'Lettre remise en main propre contre récépissé'
    : state.mode === 'huissier'
      ? 'Notification par commissaire de justice'
      : 'Lettre recommandée avec accusé de réception';

  const bailLabelFr = state.bail === 'meuble' ? 'meublé' : 'non meublé';
  const leaseRef = state.leaseDate
    ? ` signé le ${displayDate(state.leaseDate, 'fr')}`
    : '';

  const p1 = `Par la présente, ${coTenant ? 'nous vous donnons' : 'je vous donne'} congé du logement ${bailLabelFr} situé au ${propAddr}, ${propCity}, occupé en vertu du contrat de bail${leaseRef}.`;

  let p2;
  if (state.bail === 'meuble') {
    p2 = `Conformément à l’article 25-8 de la loi n° 89-462 du 6 juillet 1989, ce congé est donné avec un délai de préavis d’un (1) mois à compter de la réception de la présente.`;
  } else if (notice.months === 1) {
    const motifClause = MOTIFS[state.motif]?.clauseFr || '';
    p2 = `${motifClause} Le délai de préavis d’un (1) mois prendra effet à compter de la réception de la présente.`;
  } else {
    p2 = `Conformément à l’article 15 I de la loi n° 89-462 du 6 juillet 1989, le délai de préavis légal est de trois (3) mois à compter de la réception de la présente.`;
  }

  const endLine = notice.endDate
    ? ` Sous réserve de la date effective de réception, le préavis s’achèvera donc vers le ${displayDate(notice.endDate, 'fr')}.`
    : '';

  const keysLine = state.keysDate
    ? `À cet effet, ${coTenant ? 'nous vous proposons' : 'je vous propose'} d’effectuer l’état des lieux de sortie et la remise des clés le ${displayDate(state.keysDate, 'fr')}, ou à toute autre date à convenir ensemble.`
    : `${coTenant ? 'Nous restons' : 'Je reste'} à votre disposition afin de convenir d’un rendez-vous pour l’état des lieux de sortie et la remise des clés.`;

  const depositLine = `Conformément à l’article 22 de la loi du 6 juillet 1989, le dépôt de garantie devra être restitué dans le délai légal d’un mois (en cas de conformité avec l’état des lieux d’entrée) ou de deux mois à compter de la restitution des clés.`;

  const closing = `${coTenant ? 'Nous vous prions' : 'Je vous prie'} d’agréer, ${state.salutation} l’expression de ${coTenant ? 'nos' : 'mes'} salutations distinguées.`;

  const signatureNames = coTenant ? `${tenant} & ${coTenant}` : tenant;

  return {
    senderBlock: `${senderNames}\n${propAddr}\n${propCity}`,
    recipientBlock: `${landlord}\n${landlordAddr}\n${landlordCity}`,
    deliveryHeading,
    placeDate: `À ${cityOnly}, le ${todayFormatted}`,
    subject: `Objet : Résiliation du bail d’habitation — Congé avec préavis de ${monthsWords}`,
    salutation: state.salutation,
    paragraphs: [p1, p2 + endLine, keysLine, depositLine, closing],
    signBlock: `Fait à ${cityOnly}, le ${todayFormatted}\n\nSignature :\n${signatureNames}`
  };
}

function letterPlainText() {
  const doc = buildLetterText();
  return [
    doc.senderBlock,
    '',
    doc.recipientBlock,
    '',
    doc.deliveryHeading,
    doc.placeDate,
    '',
    doc.subject,
    '',
    doc.salutation,
    '',
    ...doc.paragraphs.flatMap(p => [p, '']),
    doc.signBlock
  ].join('\n');
}

function renderLetter() {
  const sheet = el('letterSheet');
  const doc = buildLetterText();
  sheet.replaceChildren();

  const makeDiv = (cls, text) => {
    const d = document.createElement('div');
    d.className = cls;
    d.textContent = text;
    return d;
  };

  const body = document.createElement('div');
  body.className = 'letter-body';
  for (const text of doc.paragraphs) {
    const p = document.createElement('p');
    p.textContent = text;
    body.append(p);
  }

  sheet.append(
    makeDiv('letter-sender', doc.senderBlock),
    makeDiv('letter-recipient', doc.recipientBlock),
    makeDiv('letter-meta', doc.deliveryHeading),
    makeDiv('letter-place-date', doc.placeDate),
    makeDiv('letter-subject', doc.subject),
    makeDiv('letter-body-salutation', doc.salutation),
    body,
    makeDiv('letter-sign', doc.signBlock)
  );
}

function renderCalculator() {
  const code = currentLang();
  const t = messages[code];
  const isMeuble = state.bail === 'meuble';

  el('bailVide').setAttribute('aria-pressed', String(!isMeuble));
  el('bailMeuble').setAttribute('aria-pressed', String(isMeuble));

  el('modeLrar').setAttribute('aria-pressed', String(state.mode === 'lrar'));
  el('modeHand').setAttribute('aria-pressed', String(state.mode === 'main'));
  el('modeBailiff').setAttribute('aria-pressed', String(state.mode === 'huissier'));

  const motifSelect = el('motif');
  motifSelect.value = state.motif;
  motifSelect.disabled = isMeuble;
  el('furnishedHint').hidden = !isMeuble;
  el('zoneHelperField').hidden = isMeuble;

  const zoneQuery = el('zoneQuery');
  if (zoneQuery.value !== state.zoneQuery) zoneQuery.value = state.zoneQuery;
  const effectiveZoneQuery = state.zoneQuery.trim() || state.propertyCity.trim();
  const match = checkZoneTendue(effectiveZoneQuery);
  const zoneStatus = el('zoneStatus');
  zoneStatus.dataset.match = match;
  zoneStatus.textContent = match === 'yes'
    ? t.zoneMatchYes
    : match === 'unknown'
      ? t.zoneMatchUnknown
      : t.zoneMatchEmpty;

  el('receiptDate').value = state.receiptDate;

  const notice = computeNotice();
  const badge = el('noticeBadge');
  badge.dataset.months = String(notice.months);
  badge.textContent = notice.months === 1 ? t.resultDuration1 : t.resultDuration3;
  el('legalBasis').textContent = notice.article;
  el('endDateDisplay').textContent = displayDate(notice.endDate, code);

  if (state.mode === 'lrar') {
    const sendIso = subtractBusinessDays(state.receiptDate, 3);
    el('sendByDisplay').textContent = t.resultSendPostal.replace('{date}', displayDate(sendIso, code));
  } else {
    el('sendByDisplay').textContent = t.resultSendSameDay;
  }

  if (isMeuble) {
    el('proofNote').textContent = t.resultProofNone;
  } else {
    const m = MOTIFS[state.motif] || MOTIFS.none;
    el('proofNote').textContent = code === 'fr' ? m.proofFr : m.proofEn;
  }
}

function syncFormInputs() {
  for (const key of [
    'tenantName', 'coTenantName', 'propertyAddr', 'propertyCity',
    'landlordName', 'landlordAddr', 'landlordCity', 'leaseDate', 'keysDate', 'salutation'
  ]) {
    const node = el(key);
    if (node && node.value !== state[key]) node.value = state[key];
  }
}

function renderAll() {
  renderCalculator();
  syncFormInputs();
  renderLetter();
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle + ' (FR)';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  for (const node of document.querySelectorAll('[data-placeholder]')) {
    const key = node.dataset.placeholder;
    if (Object.hasOwn(t, key)) node.setAttribute('placeholder', t[key]);
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'fr-preavis-lettre', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_STORAGE_KEY, choice);
    else localStorage.removeItem(LANG_STORAGE_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

// Calculator event wiring
el('bailVide').onclick = () => { state.bail = 'vide'; saveState(); renderAll(); };
el('bailMeuble').onclick = () => { state.bail = 'meuble'; saveState(); renderAll(); };
el('motif').onchange = e => { state.motif = e.target.value; saveState(); renderAll(); };
el('zoneQuery').oninput = e => { state.zoneQuery = e.target.value; saveState(); renderCalculator(); };

el('modeLrar').onclick = () => { state.mode = 'lrar'; saveState(); renderAll(); };
el('modeHand').onclick = () => { state.mode = 'main'; saveState(); renderAll(); };
el('modeBailiff').onclick = () => { state.mode = 'huissier'; saveState(); renderAll(); };

el('receiptDate').onchange = e => {
  if (parseISODate(e.target.value)) {
    state.receiptDate = e.target.value;
    saveState();
    renderAll();
  }
};
el('setToday').onclick = () => {
  state.receiptDate = todayISO(0);
  saveState();
  renderAll();
};

// Form input wiring
for (const key of [
  'tenantName', 'coTenantName', 'propertyAddr', 'propertyCity',
  'landlordName', 'landlordAddr', 'landlordCity', 'leaseDate', 'keysDate', 'salutation'
]) {
  const node = el(key);
  if (!node) continue;
  const ev = node.tagName === 'SELECT' || node.type === 'date' ? 'change' : 'input';
  node.addEventListener(ev, () => {
    state[key] = node.value;
    saveState();
    if (key === 'propertyCity') renderCalculator();
    renderLetter();
  });
}

el('loadSample').onclick = () => {
  state = {
    ...state,
    tenantName: 'Camille Laurent',
    coTenantName: '',
    propertyAddr: '14 rue Oberkampf, Appt 4',
    propertyCity: '75011 Paris',
    landlordName: 'Agence Bastille Immobilier',
    landlordAddr: '28 boulevard Voltaire',
    landlordCity: '75011 Paris',
    leaseDate: '2023-09-01',
    keysDate: '',
    salutation: 'Madame, Monsieur,'
  };
  saveState();
  renderAll();
  showToast(messages[currentLang()].sampleLoadedToast);
};

el('reset').onclick = () => {
  const previous = { ...state };
  state = defaultState();
  saveState();
  renderAll();
  showToast(messages[currentLang()].clearedToast, { undo: previous });
};

toastUndo.onclick = () => {
  if (!undoSnapshot) return;
  state = { ...undoSnapshot };
  saveState();
  renderAll();
  hideToast();
};

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  return false;
}

el('copyLetter').onclick = async () => {
  const t = messages[currentLang()];
  const ok = await copyText(letterPlainText());
  showToast(ok ? t.copiedToast : t.copyFailedToast);
};

el('printLetter').onclick = () => {
  window.print();
};

function shareRuleUrl() {
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/fr-preavis-lettre/'
    : location.origin + location.pathname;
  const hash = new URLSearchParams({
    bail: state.bail,
    motif: state.motif,
    mode: state.mode
  }).toString();
  return `${base}#${hash}`;
}

el('shareConfig').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const notice = computeNotice();
  const duration = notice.months === 1 ? t.resultDuration1 : t.resultDuration3;
  const url = shareRuleUrl();
  const summary = code === 'fr'
    ? `Préavis bail ${state.bail === 'meuble' ? 'meublé' : 'vide'} : ${duration} (${notice.article}) — ${url}`
    : `France lease notice (${state.bail === 'meuble' ? 'furnished' : 'unfurnished'}): ${duration} (${notice.article}) — ${url}`;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text: summary, url });
      showToast(t.sharedToast);
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  const ok = await copyText(summary);
  showToast(ok ? t.shareCopiedToast : t.copyFailedToast);
};

el('copyLink').onclick = async () => {
  const t = messages[currentLang()];
  const ok = await copyText(shareRuleUrl());
  showToast(ok ? t.linkCopiedToast : t.copyFailedToast);
};

// Keyboard shortcut: ? opens Help when not typing in an input/select/textarea
document.addEventListener('keydown', e => {
  if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      e.preventDefault();
      dialog.showModal();
    }
  }
});

// Safe escape hatch for unexpected uncaught runtime errors
window.addEventListener('error', () => {
  try { showToast('Unexpected error — reload or clear draft if needed.'); } catch {}
});

function hasUnsavedDraft() {
  return Boolean(
    state.tenantName.trim() ||
    state.coTenantName.trim() ||
    state.propertyAddr.trim() ||
    state.landlordName.trim() ||
    state.landlordAddr.trim()
  );
}

loadState();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
