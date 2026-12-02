import { FALLBACK_TYPE_COLOR, readableTextColor, typeColor } from "./color";

describe("readableTextColor", () => {
  it("renvoie du texte clair sur fond sombre", () => {
    expect(readableTextColor("#000000")).toBe("#FFFFFF");
    expect(readableTextColor("#6F35FC")).toBe("#FFFFFF");
  });

  it("renvoie du texte sombre sur fond clair", () => {
    expect(readableTextColor("#FFFFFF")).toBe("#242423");
    expect(readableTextColor("#F7D02C")).toBe("#242423");
  });
});

describe("typeColor", () => {
  it("renvoie la couleur du type, sans tenir compte de la casse", () => {
    expect(typeColor("Fire")).toBe("#EE8130");
  });

  it("renvoie une couleur par défaut pour un type inconnu", () => {
    expect(typeColor("stellar")).toBe(FALLBACK_TYPE_COLOR);
  });
});
