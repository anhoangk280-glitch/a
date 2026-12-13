/* ======================================================================
   ❄️  HIỆU ỨNG TUYẾT RƠI  ❄️
   Muốn đổi kiểu tuyết: chỉ sửa các số trong khung CÀI ĐẶT bên dưới.
   Sửa xong: lưu file rồi tải lại trang (F5). Không cần sửa index.html.
   ====================================================================== */
(function () {

    // ================= CÀI ĐẶT =================
    var CAU_HINH = {
        bat: true,              // true = có tuyết, false = tắt tuyết
        soBong: 120,            // số bông trên màn hình máy tính (tăng = dày hơn, gợi ý 60 - 200)
        coBongMin: 3,           // bông nhỏ nhất (px)
        coBongMax: 8,           // bông to nhất (px)
        tocDoMin: 0.6,          // tốc độ rơi chậm nhất (số càng lớn rơi càng nhanh)
        tocDoMax: 1.4,          // tốc độ rơi nhanh nhất
        gio: 0.4,               // gió: số dương = bay sang phải, số âm = bay sang trái, 0 = không gió
        doSang: 0.9,            // độ rõ: 0 = gần như vô hình, 1 = rõ nhất
        mau: "255, 255, 255"    // màu tuyết theo kiểu R, G, B (trắng = 255, 255, 255)
    };
    // ===========================================

    if (!CAU_HINH.bat) return;

    // Lớp vẽ tuyết phủ kín màn hình, nằm dưới chữ nên không che chữ
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;left:0;top:0;z-index:1;pointer-events:none;";
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");

    // Hình một bông tuyết mờ (vẽ sẵn một lần rồi dùng lại cho nhẹ máy)
    var hinhBong = document.createElement("canvas");
    hinhBong.width = 32;
    hinhBong.height = 32;
    var g = hinhBong.getContext("2d");
    var nen = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    nen.addColorStop(0, "rgba(" + CAU_HINH.mau + ", 1)");
    nen.addColorStop(0.4, "rgba(" + CAU_HINH.mau + ", 0.8)");
    nen.addColorStop(1, "rgba(" + CAU_HINH.mau + ", 0)");
    g.fillStyle = nen;
    g.fillRect(0, 0, 32, 32);

    var rong = 0, cao = 0, cacBong = [], lanTruoc = 0;

    function ngauNhien(a, b) {
        return a + Math.random() * (b - a);
    }

    function datLai(b, banDau) {
        b.x = Math.random() * rong;
        b.y = banDau ? Math.random() * cao : -ngauNhien(10, 120);
    }

    function taoBong(banDau) {
        var kich = ngauNhien(CAU_HINH.coBongMin, CAU_HINH.coBongMax);
        var t = (kich - CAU_HINH.coBongMin) / (CAU_HINH.coBongMax - CAU_HINH.coBongMin || 1);
        var b = {
            kich: kich,
            t: t,                                       // bông to rơi nhanh hơn, bay theo gió nhiều hơn
            v: ngauNhien(CAU_HINH.tocDoMin, CAU_HINH.tocDoMax) * (0.7 + 0.6 * t),
            lac: ngauNhien(0.2, 0.7),                   // độ lắc qua lại
            goc: Math.random() * Math.PI * 2,
            tocGoc: ngauNhien(0.01, 0.03),
            sang: CAU_HINH.doSang * ngauNhien(0.5, 1),
            x: 0,
            y: 0
        };
        datLai(b, banDau);
        return b;
    }

    function chinhKichThuoc() {
        var tiSo = Math.min(window.devicePixelRatio || 1, 2);
        rong = window.innerWidth;
        cao = window.innerHeight;
        canvas.width = Math.round(rong * tiSo);
        canvas.height = Math.round(cao * tiSo);
        canvas.style.width = rong + "px";
        canvas.style.height = cao + "px";
        ctx.setTransform(tiSo, 0, 0, tiSo, 0, 0);

        // Màn hình nhỏ (điện thoại) thì tự giảm số bông
        var soLuong = Math.max(40, Math.round(CAU_HINH.soBong * Math.sqrt((rong * cao) / (1920 * 1080))));
        while (cacBong.length < soLuong) cacBong.push(taoBong(true));
        cacBong.length = soLuong;
    }

    function veKhung(thoiGian) {
        // dt = 1 ở 60 khung hình/giây, nhờ vậy tuyết rơi đều trên mọi máy
        var dt = lanTruoc ? Math.min((thoiGian - lanTruoc) / 16.67, 3) : 1;
        lanTruoc = thoiGian;

        ctx.clearRect(0, 0, rong, cao);
        for (var i = 0; i < cacBong.length; i++) {
            var b = cacBong[i];
            b.y += b.v * dt;
            b.goc += b.tocGoc * dt;
            b.x += (Math.sin(b.goc) * b.lac + CAU_HINH.gio * (0.5 + b.t)) * dt;

            if (b.y - b.kich > cao) datLai(b, false);   // rơi hết màn hình thì quay lên đầu
            if (b.x > rong + b.kich) b.x = -b.kich;      // bay ra mép phải thì vào lại từ mép trái
            if (b.x < -b.kich) b.x = rong + b.kich;

            var co = b.kich * 2;
            ctx.globalAlpha = b.sang;
            ctx.drawImage(hinhBong, b.x - co / 2, b.y - co / 2, co, co);
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(veKhung);
    }

    chinhKichThuoc();
    window.addEventListener("resize", chinhKichThuoc);
    requestAnimationFrame(veKhung);
})();
