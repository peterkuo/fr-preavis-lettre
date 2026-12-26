# France Lease Notice & LRAR Letter (FR)

**Live App**: https://peterkuo.github.io/fr-preavis-lettre/
**Public Directory**: https://peterkuo.github.io/webApps/

A 100% local, zero-upload French residential lease notice calculator (*Préavis*) and formal registered-mail termination letter (*Lettre de congé — LRAR*) generator under *Loi Alur* (*Loi n° 89-462 du 6 juillet 1989*).

- **Region**: France (`FR`) — residential main residence (*résidence principale*).
- **Languages**: French (`fr`) and English (`en`) UI (with automatic fallback to `en` for other browser locales); generated formal letter is always in official French for French landlords and agencies.
- **Notice Rules Covered**:
  - **Furnished (*Meublé*, Art. 25-8)**: 1-month notice with no justification required.
  - **Unfurnished (*Non meublé / vide*, Art. 15 I)**: 3-month standard notice, or **1-month reduced notice** for *Zone tendue* (*Décret n° 2013-392* & *Décret n° 2023-822*) or statutory grounds (first job, transfer, involuntary job loss, new job after loss, health certificate, RSA/AAH, social housing allocation, domestic violence protection order).
  - **Date Calculation**: Calendar date-to-date (*de date à date*, Art. 641 CPC) from the landlord's expected LRAR receipt date, plus suggested mailing buffer and required proof (*justificatif*) reminder.
- **Print & Export**: Copy clean plain text, print / save A4 PDF (`@media print` strips all controls), or download the standalone `offline.html`.

> **Disclaimer**: Local estimation and template generation only — not formal legal advice. Verify your exact municipality on `service-public.fr/simulateur/calcul/zones-tendues`.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under `/fr-preavis-lettre/` with no personal input, parameters, or fragments.

## Development

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
