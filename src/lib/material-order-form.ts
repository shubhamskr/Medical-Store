export function getMaterialNotesPlaceholder(slug: string) {
  switch (slug) {
    case "gitti":
      return "e.g. 2 truck gitti chahiye, gate ke saamne unload; contact Rajesh 98XXXXXXXX";
    case "balu":
      return "e.g. 1 truck balu (ret) plastering ke liye; patli gali — chhota vehicle chahiye";
    case "mitti":
      return "e.g. 3 truck mitti site level karne ke liye, poori plot par failani hai";
    case "rubble":
      return "e.g. 2 truck rubble base filling aur compaction ke liye";
    case "bricks":
      return "e.g. 5,000 first-class itta (bricks) diwar ke liye, 2 trip mein delivery";
    case "cement":
      return "e.g. 100 bori (bags) chahiye — pehle 50 bori abhi, 50 bori agle hafte; unloading gate par";
    case "charcoal":
      return "e.g. 2 quintal 12mm TMT saria — foundation ke liye; Fe 500D brand prefer";
    default:
      return "Specify quantity required (trucks, bags, tons, etc.) and any site delivery instructions";
  }
}

export function getMaterialNotesLabel(slug: string) {
  switch (slug) {
    case "cement":
      return "Quantity Required (bags/bori)";
    case "gitti":
    case "balu":
    case "mitti":
    case "rubble":
      return "Quantity Required (trucks/tons)";
    case "bricks":
      return "Quantity Required (number of bricks)";
    default:
      return "Quantity & Requirements";
  }
}
