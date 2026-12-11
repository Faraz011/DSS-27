/* 12×12 pixel marks for the tools network ("X" = filled cell).
   Simplified, hand-drawn takes on each tool's mark so they stay legible at the
   template's 12-cell logo size. */

const G: [string, string[]][] = [
  ["Python", ["...XXXXX....", "..XX.XXXX...", "..XXXXXXX...", "......XXX...", ".XXXXXXXX.X.", "XXXXXXXXX.XX", "XX.XXXXXXXXX", ".X.XXXXXXXX.", "...XXX......", "...XXXXXXX..", "...XXXX.XX..", "....XXXXX..."]],
  ["Jupyter", ["..........XX", "..........XX", "...XXXXXX...", ".XX......XX.", "X..........X", "............", "............", "X..........X", ".XX......XX.", "...XXXXXX...", "XX..........", "XX.........."]],
  ["PyTorch", [".....X......", "....XX......", "...XX...XX..", "..XX....XX..", ".XX......X..", "XX........X.", "XX........XX", "XX........XX", "XX........XX", ".XX......XX.", "..XXX..XXX..", "....XXXX...."]],
  ["TensorFlow", ["....XX......", "..XXXXXX....", "XXXXXXXXXX..", "XX..XX..XXXX", "....XX..XX..", "....XX..XXXX", "....XX..XX..", "....XX..XX..", "....XX......", "....XX......", "....XX......", "............"]],
  ["Kaggle", ["XX..........", "XX..........", "XX......XX..", "XX.....XX...", "XX....XX....", "XX..XXX.....", "XXXXXX......", "XX..XXX.....", "XX....XX....", "XX.....XX...", "XX......XX..", "XX.......XX."]],
  ["pandas", ["..XX........", "..XX.....XX.", "..XX.....XX.", "..XX..XX.XX.", "..XX..XX.XX.", "..XX.....XX.", "..XX..XX.XX.", "..XX..XX.XX.", "..XX.....XX.", "..XX.....XX.", ".........XX.", "............"]],
  ["NumPy", [".....XX.....", "...XXXXXX...", ".XXXXXXXXXX.", "X.XXXXXXXX.X", "XX..XXXX..XX", "XXXX....XXXX", "XXXXX..XXXXX", "XXXXX..XXXXX", "XXXXX..XXXXX", ".XXXX..XXXX.", "...XX..XX...", ".....XX....."]],
  ["scikit-learn", ["............", "............", "......XXXX..", ".....XXXXXX.", "....XXXXXXXX", "XX..XXXXXXXX", "XXX.XXXXXXXX", "XXXX.XXXXXX.", "XXXX..XXXX..", ".XX.........", "............", "............"]],
  ["GitHub", ["...XXXXXX...", ".XXXXXXXXXX.", ".XX.XXXX.XX.", "XXX......XXX", "XX........XX", "XX........XX", "XX........XX", "XXX......XXX", ".XXXX..XXXX.", ".X.XX..XXXX.", "..XXX..XXX..", "...XX..XX..."]],
  ["Hugging Face", ["...XXXXXX...", ".XXXXXXXXXX.", ".XXXXXXXXXX.", "XXX.XXXX.XXX", "XXX.XXXX.XXX", "XXXXXXXXXXXX", "XX.XXXXXX.XX", "XXX......XXX", ".XXX....XXX.", ".XXXXXXXXXX.", "...XXXXXX...", "............"]],
  ["SQL", ["..XXXXXXXX..", "XXXXXXXXXXXX", "..XXXXXXXX..", "............", "..XXXXXXXX..", "XXXXXXXXXXXX", "..XXXXXXXX..", "............", "..XXXXXXXX..", "XXXXXXXXXXXX", "..XXXXXXXX..", "............"]],
  ["Keras", ["XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXX.XXX.XXXX", "XXX.XX.XXXXX", "XXX.X.XXXXXX", "XXX..XXXXXXX", "XXX.X.XXXXXX", "XXX.XX.XXXXX", "XXX.XXX.XXXX", "XXX.XXXX.XXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX"]],
  ["R", ["............", "...XXXXXX...", ".XXX....XXX.", "XX..XXXXX.XX", "X...XX..XX.X", "X...XX..XX.X", "XX..XXXXX.XX", ".XX.XX.XX.X.", "....XX..XX..", "....XX...XX.", "............", "............"]],
  ["Colab", ["............", "............", "..XXX..XXX..", ".XXXXXXXXXX.", "XX...XX...XX", "X....XX....X", "X....XX....X", "XX...XX...XX", ".XXXXXXXXXX.", "..XXX..XXX..", "............", "............"]],
  ["Docker", ["............", "......XX....", "...XX.XX....", "XX.XX.XX..X.", "XX.XX.XX.XXX", "XXXXXXXXXXX.", "XXXXXXXXXX..", "XXXXXXXXXX..", ".XXXXXXXX...", "..XXXXX.....", "............", "............"]],
];

export const TOOL_GLYPHS = G.map(([name, rows]) => ({
  name,
  cells: rows.flatMap((r, y) => [...r].flatMap((ch, x) => (ch === "X" ? [{ x, y }] : []))),
}));
