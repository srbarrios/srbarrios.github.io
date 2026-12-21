---
title: "How PGP works: the Cryptology course presentation (URV)"
date: 2006-02-10T12:00:00+00:00
author: Oscar Barrios
layout: post
comments: true
desc: "An explanation of how PGP (Pretty Good Privacy) combines symmetric and public-key cryptography, hashes and digital signatures, based on the presentation I made with my friend David Roqueta for the Cryptology course at the Universitat Rovira i Virgili."
permalink: /el-sistema-pgp/
keywords: "pgp,cryptography,criptologia,urv,student work,encryption,digital signature,public key,web of trust,openpgp"
categories:
  - Development
tags:
  - Security
---

This presentation, *El sistema PGP*, is another piece of my student days at the Universitat Rovira i Virgili. I made it for the *Criptología* (Cryptology) course together with my friend and classmate **David Roqueta Serrano**; both our names are on the first slide. It was published on the course website of the university research group and today only survives in the Internet Archive. The slides are in Spanish, so this post explains in English what they teach, step by step.

## What is PGP?

**PGP** stands for *Pretty Good Privacy*. Philip R. Zimmermann created it in 1991 to bring privacy to e-mail, at a time when messages travelled in plain text. It gives you four things:

1. **Encryption** of messages, so only the recipient can read them.
2. **Digital signature**, so the recipient knows who sent the message and that nobody changed it.
3. **Compression**, which makes messages smaller and also removes patterns that help an attacker.
4. **E-mail compatibility**, by turning the binary result into plain text (ASCII armor) that any mail system can carry.

The version we studied, PGP 9.0, used **AES-256** for encryption, **SHA-1** as the hash function (older versions used MD5), and BZip2, ZLIB or Zip for compression.

## The idea behind it: mixing two kinds of cryptography

- **Symmetric encryption** (such as AES) uses one secret key to encrypt and decrypt. It is very fast, but both parties must share the key first, and sending a key safely is the very problem you are trying to solve.
- **Public-key (asymmetric) encryption** gives each person a pair of keys. What one key encrypts, only the other can decrypt. You publish your *public key* and keep your *private key* secret. It solves the key-sharing problem, but it is slow for long messages.

PGP uses both. The message is encrypted with a fast, random, one-time **symmetric key** (the *session key*), and only that small key is encrypted with the recipient's public key. The result of that last step is what the slides call the **digital envelope** (*sobre digital*).

## Sending a message, step by step

Both users have installed PGP, so each already has a generated pair of keys. When the sender writes a confidential message:

1. **Hash.** PGP calculates a summary of the message with a hash function. The hash is a short fixed-size number *H*: any tiny change in the message produces a completely different one.
2. **Sign.** It encrypts *H* with the **sender's private key**. That is the **digital signature**. Only the sender can create it.
3. **Encrypt the package.** The message, the signature and the sender's **certificate** (the public key with its identity) are encrypted together with a random **symmetric key**.
4. **Seal the envelope.** The symmetric key is encrypted with the **recipient's public key**.

The encrypted message plus the digital envelope is what travels over the network.

## Receiving it

1. The recipient's computer opens the digital envelope with the **recipient's private key** and recovers the symmetric key.
2. With it, it decrypts the message, the certificate and the signature.
3. It calculates the hash of the received text, *H\**.
4. It decrypts the signature with the **sender's public key** (taken from a PKI, or in our demo, sent along with the message) and obtains *H*.

## What we gain if both hashes match

- **Integrity.** If *H* and *H\** are equal, the message was not altered on the way.
- **Authenticity** (and non-repudiation). Only the sender's private key could have produced that signature, so the identity is confirmed.
- **Confidentiality.** Only the recipient's private key opens the envelope, so nobody else could read the message.

## But how do I know a public key is really theirs?

If someone swaps the public key you downloaded for their own, they can read your messages. PGP gives two answers:

- A **PKI** (*Public Key Infrastructure*), where trusted authorities issue and sign certificates. In our example we simply sent the public key along with the message, to avoid extracting it from a PKI.
- The **web of trust** (*anillos de confianza*, key rings). Instead of a central authority, every user keeps a ring of public keys and certificates and assigns each person a level of trust: **none, partial or full**. From those levels PGP computes how much to trust each key:
  - A certificate signed by a person you fully trust is fully trusted.
  - A certificate signed by someone with zero trust is ignored.
  - If several **partially trusted** people sign the same certificate (same public key), PGP treats the new certificate as fully trusted.
  - If a certificate is not fully trusted you can still verify signatures and send encrypted mail, but PGP shows a **warning**.

## The practical part

The second half of the presentation is a walkthrough with the **PGP 9.0 desktop software**: installation, licensing, key generation (name, e-mail and passphrase), the global key directory, and **encrypting and signing** an e-mail from the sender's side and decrypting and verifying it on the recipient's. The passphrase matters: it protects your private key on disk, so it is the real secret of the whole system.

## And today?

The ideas have aged very well, but the details have moved on:

- PGP became the open standard **OpenPGP** (RFC 4880, updated by RFC 9580), implemented by free software such as **GnuPG**.
- **SHA-1 is considered broken** for signatures; modern implementations use SHA-256 or stronger.
- The same hybrid pattern (public key to agree on a symmetric key, symmetric cipher for the data) is what TLS, the protocol behind HTTPS, does. Signing Git commits and Linux packages still relies on the same signatures.

## Download the slides

- [PDF version of the presentation]({{ '/static/assets/img/blog/El_sistema_PGP.pdf' | relative_url }})
- [PowerPoint version (1.5 MB)]({{ '/static/assets/img/blog/El_sistema_PGP.ppt' | relative_url }})
- [Original, as archived by the Internet Archive in 2009](https://web.archive.org/web/20090219070236/http://crises-deim.urv.cat:80/criptologia/pgp.ppt)

<div id="pdf_pgp"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdfobject/2.2.5/pdfobject.min.js"></script>
<script>
var options = {
	fallbackLink: "<iframe data-consent-src='https://docs.google.com/viewer?url=https://oscarbarrios.tech/static/assets/img/blog/El_sistema_PGP.pdf&embedded=true' style='width:100%; height:800px;' frameborder='0'></iframe><br><p><a href='[url]'>Download PDF</a></p>",
    height: "800px",
    pdfOpenParams: { view: 'FitH', page: '1' }
};
PDFObject.embed("/static/assets/img/blog/El_sistema_PGP.pdf", "#pdf_pgp", options);
</script>

Related student work: [Mr. Planet](/mr-planet-augmented-reality/) and the [study of BitTorrent](/estudio-bittorrent/).
