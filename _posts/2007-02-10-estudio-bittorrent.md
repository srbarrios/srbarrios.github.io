---
title: "Estudio de BitTorrent (P2P & CDNs, URV)"
date: 2007-02-10T12:00:00+00:00
author: Oscar Barrios
layout: post
comments: true
desc: "A paper about the architecture of the BitTorrent protocol written as a student at the Universitat Rovira i Virgili, together with Jonathan Hernández Velasco, for the P2P & CDNs course."
permalink: /estudio-bittorrent/
keywords: "bittorrent,p2p,cdn,urv,paper,student work,peer to peer"
categories:
  - Development
tags:
  - P2P
---

A piece of my student days: a study of the **BitTorrent** protocol written in Spanish with my university mate [Jonathan Hernández Velasco](https://jbilbo.com/) for the *P2P & CDNs* course of my computer engineering degree at the Universitat Rovira i Virgili (Group 7 - P2P), in scientific paper format (the PDF dates from February 2007).

It covers:

- **Architecture**: web servers, `.torrent` files, trackers and peers (seeders and leechers), and the *Tit for Tat* participation strategy, a variant of the prisoner's dilemma.
- **The `.torrent` file and B-encoding**, and how SHA-1 hashes ensure the integrity of every piece.
- **Peer messages**: choke, unchoke, interested, have, bitfield, request, piece... and the extensions for bandwidth reservation and retransmission.
- **DHT trackers**, to remove the tracker as a bottleneck and single point of failure.
- **Security** and **different BitTorrent implementations**, from the official client written in Python by Bram Cohen to the clients that extend it.

The original is also hosted by Jonathan at [jbilbo.com](https://jbilbo.com/estudios/Estudio_Bittorrent_paper.pdf).

<div id="pdf_bittorrent"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdfobject/2.2.5/pdfobject.min.js"></script>
<script>
var options = {
	fallbackLink: "<iframe data-consent-src='https://docs.google.com/viewer?url=https://oscarbarrios.tech/static/assets/img/blog/Estudio_Bittorrent_paper.pdf&embedded=true' style='width:100%; height:800px;' frameborder='0'></iframe><br><p><a href='[url]'>Download PDF</a></p>",
    pdfOpenParams: { view: 'FitH', page: '1' }
};
PDFObject.embed("/static/assets/img/blog/Estudio_Bittorrent_paper.pdf", "#pdf_bittorrent", options);
</script>
