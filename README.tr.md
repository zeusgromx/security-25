# 🛡️ security-25 (guvenlik-25)

**Uygulamanı yapay zekâ yazdı. Yayına almadan önce güvenli hale getir.**

`security-25`, yapay zekâ kodlama ajanları (Claude Code ve markdown talimat okuyan
diğer ajanlar) için bir skill'dir. Projene **25 maddelik güvenlik denetimi uygular,
bulduğu açıkları düzeltir, düzeltmeleri sınar ve rapor yazar**. Her maddeyi
kullandığın teknolojiye göre uyarlar.

[English](README.md) · **Türkçe** · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [Português](README.pt-BR.md)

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

## 25 madde

| # | Madde | # | Madde |
|---|-------|---|-------|
| 1 | Sağlam kimlik doğrulama (2FA, hesap numaralandırma yok) | 14 | Güvenlik başlıkları (CSP, HSTS…) |
| 2 | API anahtarları koddan ve istemciden gizli | 15 | Güvenli oturum çerezleri |
| 3 | Veritabanı güvenliği (en az yetki, RLS) | 16 | CSRF koruması |
| 4 | HTTPS zorunlu | 17 | Süreli, tek kullanımlık şifre sıfırlama |
| 5 | Şifreler hash'li (bcrypt/argon2) | 18 | Yükleme türü ve boyut sınırı |
| 6 | Sunucuda doğrulama | 19 | Fiyat ve ödeme sunucuda doğrulanır |
| 7 | XSS koruması | 20 | Yayında debug kapalı |
| 8 | Şüpheli hareketler kayıtlı | 21 | Açığı olan bağımlılıklar güncel |
| 9 | Yönetim yolları ve IDOR | 22 | Kullanılmayan paketler kaldırılmış |
| 10 | Parametreli sorgular (SQLi yok) | 23 | Açıkta dosya yok (`.env`, `.git`, yedekler) |
| 11 | Ortam değişkenleri | 24 | Git geçmişinde sır yok |
| 12 | İstek sınırı | 25 | Sızan anahtarlar iptal edilip yenilenmiş |
| 13 | Kısıtlı CORS | | |

Ayrıntılar: [`SKILL.md`](plugins/guvenlik-25/skills/guvenlik-25/SKILL.md).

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

Diğer ajanlar (Cursor, Codex, Copilot…) için [`SKILL.md`](plugins/guvenlik-25/skills/guvenlik-25/SKILL.md)
dosyasını kurallarına veya `AGENTS.md` dosyana ekle.

## Kullanım

Projeni aç ve şunu söyle: **"Güvenliği sağla"**, **"25 maddeyi uygula"** ya da
**"güvenlik denetimi yap"**.

## GitHub Action: her PR'ı denetle

Skill'i her pull request'te **salt okuma** modunda çalıştırır ve bulguları PR'a yorum
olarak yazar. CI'da kodunu asla değiştirmez.

```yaml
# .github/workflows/security-25.yml
name: security-25
on:
  pull_request:
    types: [opened, synchronize, ready_for_review, reopened]
jobs:
  audit:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
      id-token: write
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: zeusgromx/security-25@v0
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          language: Türkçe
```

[`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action) üzerine
kurulu, bu yüzden repoda Claude GitHub App'in de kurulu olması gerekir.
Tam örnek: [`examples/github-action/`](examples/github-action/security-25.yml).

## Demolar

| Demo | Yığın | Kasıtlı açık |
|------|-------|--------------|
| [`demo/`](demo) | Node + Express + SQLite | 18 ([liste](demo/EXPECTED-FINDINGS.md)) |
| [`demo-nextjs-supabase/`](demo-nextjs-supabase) | Next.js 16 + Supabase | 17: tarayıcıda service-role anahtarı, kapalı RLS, kendini admin yapma, korumasız server action'lar… ([liste](demo-nextjs-supabase/EXPECTED-FINDINGS.md)) |

Express demo'sunun denetim sonrası hali
[`examples/demo-hardened/`](examples/demo-hardened) klasöründe: 20 düzeltme, 13 güvenlik
testi ve rapor. ⚠️ Demoları asla yayına alma.

## Uyarı

Bu skill ajanı çok daha titiz yapar ama profesyonel bir sızma testinin yerini tutmaz.
Yaptığı her değişikliği gözden geçir.

## Katkı

Yeni maddeler, teknolojiye özel ipuçları, çeviriler ve yeni demolar çok değerli:
[CONTRIBUTING.md](CONTRIBUTING.md) ve
[başlangıç görevleri](https://github.com/zeusgromx/security-25/issues?q=is%3Aopen+label%3A%22good+first+issue%22).

## Lisans

[MIT](LICENSE). İşine yaradıysa bir ⭐ bırakmayı unutma.
