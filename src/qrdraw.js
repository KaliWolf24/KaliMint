(function (root) {
  "use strict";

  function draw(canvas, text) {
    if (!canvas || typeof qrcode !== "function") return false;
    var qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    var count = qr.getModuleCount();
    var scale = 6;
    var border = 4;
    var size = (count + border * 2) * scale;
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#07110f";
    for (var row = 0; row < count; row += 1) {
      for (var col = 0; col < count; col += 1) {
        if (qr.isDark(row, col)) {
          ctx.fillRect((col + border) * scale, (row + border) * scale, scale, scale);
        }
      }
    }
    return true;
  }

  root.KaliMintQr = { draw: draw };
})(typeof globalThis !== "undefined" ? globalThis : this);
