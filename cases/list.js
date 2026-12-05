// Danh sách vụ án có trên web. Thêm vụ mới: thêm mã vào mảng dưới (tools/make_case.py tự làm việc này).
// Vụ đầu tiên là vụ mặc định trên trang chủ.
window.KBS_CASE_LIST = ["hoa-su"];
window.KBS_CASE_VER = "1796463193";
window.KBS_CASE_LIST.forEach(function (id) {
  document.write('<script src="cases/' + id + '.js?v=' + (window.KBS_CASE_VER || "1") + '"><\/script>');
});
