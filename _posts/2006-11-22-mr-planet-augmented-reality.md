---
title: "Mr. Planet: an open-source augmented reality toolkit (URV, 2006-2007)"
date: 2006-11-22T12:00:00+00:00
author: Oscar Barrios
layout: post
comments: true
desc: "Mr. Planet is the augmented reality application I built as a computer science student at the Universitat Rovira i Virgili, within the PLANET research project. C++, OGRE and ARToolKit, released as GPL software."
permalink: /mr-planet-augmented-reality/
keywords: "augmented reality,ar,ogre,artoolkit,c++,urv,planet,student project,open source"
categories:
  - Development
tags:
  - Augmented Reality
---

Long before DecoSnapp, my first contact with augmented reality happened at university. While I was studying computer engineering (2002-2008) at the [Universitat Rovira i Virgili](https://www.urv.cat/) (Tarragona) I joined the AST research group and worked on **Mr. Planet**, the augmented reality tool of the [PLANET project](https://planet.urv.es/planet.urv.es/index.html) (*Augmented Collaborative Platform for content distribution and advanced training*, funded by the Spanish Ministry of Science and Technology, 2003-2006). It later became my final-year university project.

## What it does

Mr. Planet is augmented reality software with a simple user interface. You link 3D models made with your favourite CAD or 3D editor (AutoCAD, 3D Studio...) to printed fiducial patterns, and a cheap webcam is enough to see the models on top of the real world. Scale, rotation and translation are set from a simple options menu, one model can be attached to several patterns, and one pattern can carry several models. Models can even carry animations.

The goal of the project was **low-cost augmented reality for advanced training** (architecture, medicine, scientific simulation), so we used webcams and marker recognition with machine vision instead of expensive devices.

## Versions

- **Mr. Planet Lite** (C++ and OpenGL): release 1.0 on 22 February 2006 and release 1.1 on 3 April 2006, with scene persistence.
- **Mr. Planet 2 / "Dos"** (C++ and [OGRE](https://www.ogre3d.org/)): released on 22 November 2006, with [ARToolKit](https://github.com/artoolkit/ARToolKit5) for pattern recognition, an architecture open to other tracking libraries, and a console with a Python wrapper.
- **GPL source code** published on SourceForge on 3 January 2007, and release 2.0.1 on 28 May 2007.

## Videos

<div class="row">
  <div class="col-lg-6">{% include youtube.html id="HzWP8bhViz4" title="Mr. Planet v2.0 (Open Source soon!)" %}</div>
  <div class="col-lg-6">{% include youtube.html id="HnwXT09Pef8" title="Mr.Planet v2.0 (Open Source soon..)" %}</div>
</div>

## Where to find it

- Project page at the university: [PlanetRV, augmented collaboration environment](https://planet.urv.es/planet.urv.es/planetrv/index.html), with manuals (Spanish and English), demos and downloads.
- Source code and releases, under GPL v2: [sourceforge.net/projects/mrplanet](https://sourceforge.net/projects/mrplanet/).
- The announcement and discussion with the OGRE community: [Mr. Planet v2.0 in the OGRE forums](https://forums.ogre3d.org/viewtopic.php?t=26371). I posted there as *raxo*.
- Part of the PLANET research: [planet.urv.es](https://planet.urv.es/planet.urv.es/index.html).

Co-authors listed at the university page: Pedro García López, Maria Ferré, Toni Tur and Helio Tejedor Navarro. The PlanetAR work also led to a spin-off company, ApFeel, awarded a 2006 innovation and entrepreneurship grant.
