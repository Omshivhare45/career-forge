// Supplement existing lectures only where a matching judged problem is available.
export const practiceByVideo = {
  YTTdLgyqOLY: [74, 73],
  UdO2NeHB46c: [947],
  zOhUavxlzw4: [943],
  'GqtyVD-x_jY': [872],
  '9u2BJfmWNEg': [957],
  NKJnHewiGdc: [574],
  VTr3Nh7BadI: [395],
  '8lWxaRviJBA': [873],
  dVUR3Rm6biE: [520],
  KxLtIrCyXwE: [516],
  ndfjV_yHpgQ: [498],
  ijpVpsmpJtQ: [518],
  Fe2GeXEzWM0: [290],
  MYHajVcnXSA: [636],
};
export const babbarIds = Object.values(practiceByVideo)
  .flat()
  .map((n) => 'a2z-' + n);
