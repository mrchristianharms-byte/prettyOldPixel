// Redaktionelle Zuordnung anhand der Videotitel; neue Videos werden separat geprüft.
export const sonstigesTags = [
  {
    id: "wichteln", label: "Wichteln",
    videoIds: [
      "479_BAlCUwM", "kCFPsLBp3Mo", "87lfXklKaTU", "cjyr3sFs0kQ", "nB2B15PePXY",
      "fA6d8Krp4Dc", "l_3WEtVC8-0", "8G9wP2MHOpA", "pTJFM4aIqYs", "x-8PLFNQFuA",
      "Xfj1H4WaoFc", "mFIqxlNNkFk", "8g7WTB55CgY", "AbRrw8TRm04", "xaaNAdEKrdo",
      "vLuIngRfNZU", "NMt2qL-lqlA", "sSc_RpAbr0w", "3iLAd3t4oEI",
    ],
  },
  {
    id: "feste-und-jahresabschluss", label: "Advent, Feste & Jahresabschluss",
    videoIds: [
      "0EdCyMFCqwk", "mShJYOd9pp4", "ePoQ_qJe8Q8", "VtHMjjNHC5w", "2vchyVngka8",
      "MeNAn3IZB-8", "qycBsPNmHWo", "jIM_RBJnNBY", "NhNH5I3YQv4", "FWl9Ca2EGFk",
      "Nhne7u4ri2I", "JXS0YwjYqOU", "s9_fym3zIkk", "rLZflRV1XwY", "hApWhO8jl-Q",
      "1-VddrXDcEA", "zUO3Vv4CtUk", "b7azbXXWywM",
    ],
  },
  {
    id: "spielelisten", label: "Spielelisten & Highlights",
    videoIds: [
      "S4AcQo96r8c", "6ZI018eQWnA", "au6D_NOh2bM", "4xG3oVivgg4", "sffZGWorw5w",
      "jmO_-SjO39Q", "NkCX8_4EKGA", "0JtBU1Yiufg", "DdHZNCdZgnI", "9OFrfwur2Gs",
      "mOhemRTktmU", "81IdKWDniNY", "PAlhE1S7kjk",
    ],
  },
  {
    id: "re-invented", label: "re.invented",
    videoIds: ["KRker5bSpN4", "iFP4nrtIz78", "9Rp1vcl4JSU", "8nqOWnfl-Cw", "UR0MMFM9BnI", "SBBxuufkNfA", "zw18FXkucu0"],
  },
  {
    id: "sammlung", label: "Sammlung & Rundgänge",
    videoIds: ["Ej0m56sQZgM", "a4RwM4rVIzU", "KU41R1mTLWM", "eQCPdmcfUZo", "tD4UTG05hbM", "1cBLiiVnpKQ", "FcUplrNuWCM", "ZLkKA9eXBFg"],
  },
  {
    id: "kanal-und-community", label: "Kanal & Community",
    videoIds: ["Cs0dMVirGAI", "qkis3wynWBg", "qY15mm84Bp8", "0As7rZo2hro", "HG8kzjb4KRo", "SKdYf1kQ9Hg", "cb2KyjXE8Yw", "j1e5VuGXcvs", "Uz8DlXPh7aU"],
  },
  {
    id: "spielesessions", label: "Spielesessions & Shareware",
    videoIds: ["dSa9AF8ValY", "JSFJ2FCCF98", "tdpgdxwJYqQ", "s0xuUVyfrp4", "FNIVfzUMOgg", "iovuFSPzkH8"],
  },
];

export const sonstigesTagByVideo = new Map();
for (const { id, label, videoIds } of sonstigesTags) {
  for (const videoId of videoIds) {
    if (sonstigesTagByVideo.has(videoId)) throw new Error(`Doppeltes Sonstiges-Tag für ${videoId}.`);
    sonstigesTagByVideo.set(videoId, { id, label });
  }
}
