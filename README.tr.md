# 🛡️ security-25 (guvenlik-25)

**Uygulamanı yapay zekâ yazdı. Yayına almadan önce güvenli hale getir.**

`security-25`, yapay zekâ kodlama ajanları (Claude Code ve markdown talimat okuyan
diğer ajanlar) için bir skill'dir. Projene **25 maddelik güvenlik denetimi uygular,
bulduğu açıkları düzeltir, düzeltmeleri sınar ve rapor yazar**. Her maddeyi
kullandığın teknolojiye göre uyarlar.

🇬🇧 [English README](README.md)

![security-25 demo uygulamadaki açıkları bulup düzeltiyor](assets/demo.gif)

## Ne yapar?

1. **Keşif:** teknoloji yığını, rotalar, kimlik doğrulama, yüklemeler, ödemeler
2. **Denetim:** 25 madde (büyük projelerde paralel alt ajanlarla)
3. **Doğrulama:** her bulguyu kodda teyit eder, yanlış alarmı düzeltmez
4. **Düzeltme:** açığı kapatan en küçük değişiklik
5. **Sınama:** güvenlik testleri yazar, çalışan sunucuya gerçek istek atar
6. **Rapor:** `GUVENLIK-RAPORU.md` (✅ zaten vardı / 🔧 düzeltildi / ⚠️ elle yapılmalı)

Senin onayın olmadan commit, deploy, anahtar iptali veya git geçmişi değişikliği
**yapmaz**; `.env` değerlerini sohbete yazmaz.

## Kurulum (Claude Code)

```
/plugin marketplace add zeusgromx/security-25
/plugin install guvenlik-25@security-25
```

veya elle:

```bash
git clone https://github.com/zeusgromx/security-25
cp -r security-25/plugins/guvenlik-25/skills/guvenlik-25 ~/.claude/skills/
```

Diğer ajanlar için [`SKILL.md`](plugins/guvenlik-25/skills/guvenlik-25/SKILL.md)
dosyasını kurallarına ekle.

## Kullanım

Projeni aç ve şunu söyle: **"Güvenliği sağla"**, **"25 maddeyi uygula"** ya da
**"güvenlik denetimi yap"**.

## Demo

[`demo/`](demo) klasöründe **kasıtlı olarak 18 açık bırakılmış** küçük bir Express
mağazası var. Skill'i onun üzerinde dene. Denetim sonrası hali
[`examples/demo-hardened/`](examples/demo-hardened) klasöründe: 20 düzeltme, 13 güvenlik testi ve rapor. ⚠️ Demo'yu asla yayına alma.

## Uyarı

Bu skill ajanı çok daha titiz yapar ama profesyonel bir sızma testinin yerini tutmaz.
Yaptığı her değişikliği gözden geçir.

## Lisans

[MIT](LICENSE). İşine yaradıysa bir ⭐ bırakmayı unutma.
