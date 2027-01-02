# Digital Business Card

Make a **digital business card** in a minute: a **vCard** file people can save to their phone, a **QR code** for your shop counter or flyer, and a **shareable card page**.

**Live demo:** https://itsmefaijas.github.io/digital-business-card/

- vCard 3.0 with name, company, title, phones, WhatsApp, email, website, address and note; correct escaping and 75-byte line folding, Arabic names work
- QR code as SVG on the page and PNG download (scan to save the contact)
- Card link: your details are packed into the link (`#d=…`), so the card works with no server or database; only known fields are read back
- Call, WhatsApp, email and website buttons on the card
- **LinkedIn and Instagram** links on the card and in the vCard, plus your **name in Arabic**
- **Card colour** of your choice, kept in the share link
- **Print a QR stand**: a full page with your name and a large QR code for the counter or reception desk
- **Share** button on phones (uses the phone's own share sheet)

## Third-party

QR codes use [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT), included in `vendor/`. See `THIRD_PARTY.md`.

## Tests

```bash
node --test
```

## License

MIT © Faijas · AutoTechServe
